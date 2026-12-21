import mongoose from "mongoose";
import { IInvoiceRepository } from "../../interfaces/invoice/IInvoiceRepository";
import { IRefundService, RefundResult } from "../../interfaces/payment/IRefundService";
import { IWalletService } from "../../interfaces/wallet/IWalletService";
import { Role } from "../../shared/enums/role.enum";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "../../shared/errors/HttpErrors";

export class RefundService implements IRefundService {
  constructor(
    private readonly invoiceRepo: IInvoiceRepository,
    private readonly walletService: IWalletService,
  ) {}

  async refundInvoice(invoiceId: string, actorId: string, actorRole: Role): Promise<RefundResult> {
    const invoice = await this.invoiceRepo.findById(invoiceId);
    if (!invoice) throw new NotFoundError("Invoice not found");

    const customerId = this.extractId(invoice.customerId);
    if (actorRole !== Role.ADMIN && customerId !== actorId) {
      throw new ForbiddenError("Only the invoice customer or an admin can request a refund");
    }
    if (invoice.paymentStatus === "refunded") {
      throw new ConflictError("Invoice has already been refunded");
    }
    if (invoice.paymentStatus !== "paid_online") {
      throw new BadRequestError("Only paid online invoices can be refunded");
    }
    if (!Number.isFinite(invoice.total) || invoice.total <= 0) {
      throw new BadRequestError("Invoice amount is invalid for refund");
    }

    const session = await mongoose.startSession();
    let result: RefundResult | undefined;
    try {
      await session.withTransaction(async () => {
        const claimedInvoice = await this.invoiceRepo.claimForRefund(invoiceId, customerId, session);
        if (!claimedInvoice) {
          throw new ConflictError("Invoice is already refunded or no longer eligible");
        }

        const transaction = await this.walletService.creditWallet(
          customerId,
          invoice.total,
          {
            reason: "invoice_refund_wallet",
            orderId: this.extractId(invoice.orderId),
            invoiceId,
          },
          session,
        );

        result = {
          invoice: claimedInvoice,
          transaction,
          // No Razorpay refund is attempted in this wallet-only task.
          gatewayRefundProcessed: false,
        };
      });

      if (!result) throw new ConflictError("Refund transaction was not completed");
      return result;
    } finally {
      await session.endSession();
    }
  }

  private extractId(ref: unknown): string {
    if (ref && typeof ref === "object" && "_id" in (ref as Record<string, unknown>)) {
      return String((ref as { _id: unknown })._id);
    }
    return String(ref);
  }
}
