import { createHmac, timingSafeEqual } from "crypto";
import { env } from "../../config/env";
import { razorpayClient, razorpayKeyId } from "../../config/razorpay";
import { CreatePaymentOrderDto, VerifyPaymentDto } from "../../dto/payment/payment.dto";
import { IInvoiceRepository } from "../../interfaces/invoice/IInvoiceRepository";
import { IInvoiceService } from "../../interfaces/invoice/IInvoiceService";
import {
  IPaymentService,
  PaymentOrderResult,
  PaymentVerificationResult,
} from "../../interfaces/payment/IPaymentService";
import { IPaymentRepository } from "../../interfaces/payment/IPaymentRepository";
import { IWalletService } from "../../interfaces/wallet/IWalletService";
import { INotificationService } from "../../interfaces/notification/INotificationService";
import { IInvoice } from "../../models/invoice.model";
import { IPayment } from "../../models/payment.model";
import { BadRequestError, ForbiddenError, NotFoundError } from "../../shared/errors/HttpErrors";
import { Role } from "../../shared/enums/role.enum";

export class PaymentService implements IPaymentService {
  constructor(
    private readonly paymentRepo: IPaymentRepository,
    private readonly invoiceRepo: IInvoiceRepository,
    private readonly invoiceService: IInvoiceService,
    private readonly walletService: IWalletService,
    private readonly notificationService: INotificationService,
  ) {}

  private extractId(ref: unknown): string {
    if (ref && typeof ref === "object" && "_id" in (ref as Record<string, unknown>)) {
      return String((ref as { _id: unknown })._id);
    }
    return String(ref);
  }

  private requireRazorpay() {
    if (!razorpayClient || !razorpayKeyId || !env.RAZORPAY_KEY_SECRET) {
      throw new BadRequestError("Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.");
    }
    return razorpayClient;
  }

  private isValidSignature(orderId: string, paymentId: string, signature: string): boolean {
    const secret = env.RAZORPAY_KEY_SECRET;
    if (!secret) return false;

    const expected = createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");
    const expectedBuffer = Buffer.from(expected, "utf8");
    const providedBuffer = Buffer.from(signature, "utf8");

    return expectedBuffer.length === providedBuffer.length
      && timingSafeEqual(expectedBuffer, providedBuffer);
  }

  private async markFailed(payment: IPayment): Promise<void> {
    await this.paymentRepo.updateIfStatus(payment._id.toString(), "created", { status: "failed" });
  }

  private amountInSmallestUnit(amount: number): number {
    const smallestUnit = Math.round(amount * 100);
    if (!Number.isSafeInteger(smallestUnit) || smallestUnit <= 0) {
      throw new BadRequestError("Invoice amount is invalid for Razorpay payment");
    }
    return smallestUnit;
  }

  async createOrder(customerId: string, dto: CreatePaymentOrderDto): Promise<PaymentOrderResult> {
    const invoice = await this.invoiceRepo.findById(dto.invoiceId);
    if (!invoice) throw new NotFoundError("Invoice not found");

    const invoiceCustomerId = this.extractId(invoice.customerId);
    if (invoiceCustomerId !== customerId) throw new ForbiddenError("Unauthorized");
    if (invoice.paymentStatus !== "pending") throw new BadRequestError("Invoice is already settled");

    const existingPayment = await this.paymentRepo.findActiveByInvoiceId(dto.invoiceId);
    if (existingPayment?.status === "paid") {
      throw new BadRequestError("Invoice is already settled");
    }

    const amount = this.amountInSmallestUnit(invoice.total);
    const client = this.requireRazorpay();

    if (existingPayment) {
      return {
        payment: existingPayment,
        razorpayKeyId,
        razorpayOrderId: existingPayment.razorpayOrderId,
        amount,
        currency: "INR",
      };
    }

    const razorpayOrder = await client.orders.create({
      amount,
      currency: "INR",
      receipt: `invoice-${String(invoice._id)}`.slice(0, 40),
      notes: { invoiceId: dto.invoiceId, customerId },
    });

    const payment = await this.paymentRepo.create({
      orderId: this.extractId(invoice.orderId) as unknown as IPayment["orderId"],
      invoiceId: invoice._id as unknown as IPayment["invoiceId"],
      customerId: invoice.customerId as unknown as IPayment["customerId"],
      razorpayOrderId: razorpayOrder.id,
      amount: invoice.total,
      status: "created",
    });

    return {
      payment,
      razorpayKeyId,
      razorpayOrderId: razorpayOrder.id,
      amount,
      currency: "INR",
    };
  }

  async verifyPayment(customerId: string, dto: VerifyPaymentDto): Promise<PaymentVerificationResult> {
    const payment = await this.paymentRepo.findByRazorpayOrderId(dto.razorpayOrderId);
    if (!payment) throw new NotFoundError("Payment order not found");

    if (this.extractId(payment.invoiceId) !== dto.invoiceId) {
      throw new BadRequestError("Payment does not belong to this invoice");
    }
    if (this.extractId(payment.customerId) !== customerId) throw new ForbiddenError("Unauthorized");

    const invoice = await this.invoiceRepo.findById(dto.invoiceId);
    if (!invoice) throw new NotFoundError("Invoice not found");
    if (this.extractId(invoice.customerId) !== customerId) throw new ForbiddenError("Unauthorized");
    if (invoice.paymentStatus !== "pending") throw new BadRequestError("Invoice is already settled");

    if (payment.status === "paid") {
      if (payment.razorpayPaymentId !== dto.razorpayPaymentId) {
        throw new BadRequestError("Payment has already been verified with another payment");
      }
      return { payment, invoice };
    }
    if (payment.status === "failed") throw new BadRequestError("Payment attempt has failed");

    if (!this.isValidSignature(dto.razorpayOrderId, dto.razorpayPaymentId, dto.razorpaySignature)) {
      await this.markFailed(payment);
      throw new BadRequestError("Invalid Razorpay payment signature");
    }

    const existingPayment = await this.paymentRepo.findByRazorpayPaymentId(dto.razorpayPaymentId);
    if (existingPayment && existingPayment._id.toString() !== payment._id.toString()) {
      await this.markFailed(payment);
      throw new BadRequestError("Razorpay payment is already associated with another order");
    }

    const client = this.requireRazorpay();
    let razorpayPayment;
    try {
      razorpayPayment = await client.payments.fetch(dto.razorpayPaymentId);
    } catch {
      throw new BadRequestError("Unable to verify Razorpay payment");
    }

    const expectedAmount = this.amountInSmallestUnit(invoice.total);
    if (
      razorpayPayment.order_id !== dto.razorpayOrderId
      || Number(razorpayPayment.amount) !== expectedAmount
      || razorpayPayment.status !== "captured"
    ) {
      await this.markFailed(payment);
      throw new BadRequestError("Razorpay payment could not be verified");
    }

    const updatedPayment = await this.paymentRepo.updateIfStatus(payment._id.toString(), "created", {
      razorpayPaymentId: dto.razorpayPaymentId,
      razorpaySignature: dto.razorpaySignature,
      status: "paid",
    });

    if (!updatedPayment) {
      const currentPayment = await this.paymentRepo.findByRazorpayOrderId(dto.razorpayOrderId);
      if (currentPayment?.status === "paid" && currentPayment.razorpayPaymentId === dto.razorpayPaymentId) {
        return { payment: currentPayment, invoice };
      }
      throw new BadRequestError("Payment verification is already in progress");
    }

    const settledInvoice = await this.invoiceService.payOnline(dto.invoiceId, customerId);
    await this.notificationService.create({
      userId: customerId,
      role: Role.USER,
      type: "payment",
      title: "Payment successful",
      body: `Payment for invoice ${String(invoice._id)} was completed successfully.`,
      link: `/bookings/${this.extractId(invoice.orderId)}`,
      metadata: { invoiceId: String(invoice._id), orderId: this.extractId(invoice.orderId) },
    });
    return { payment: updatedPayment, invoice: settledInvoice };
  }

  async refundToWallet(customerId: string, invoiceId: string): Promise<IInvoice> {
    const invoice = await this.invoiceRepo.findById(invoiceId);
    if (!invoice) throw new NotFoundError("Invoice not found");
    if (this.extractId(invoice.customerId) !== customerId) throw new ForbiddenError("Unauthorized");
    if (invoice.paymentStatus === "refunded") throw new BadRequestError("Invoice is already refunded");
    if (invoice.paymentStatus !== "paid_online") {
      throw new BadRequestError("Only online-paid invoices can be refunded");
    }

    const claimedInvoice = await this.invoiceRepo.claimForRefund(invoiceId, customerId);
    if (!claimedInvoice) throw new BadRequestError("Refund is already being processed");

    await this.walletService.creditWallet(customerId, claimedInvoice.total, {
      reason: "Refund for paid service invoice",
      orderId: this.extractId(claimedInvoice.orderId),
      invoiceId,
    });

    return claimedInvoice;
  }
}
