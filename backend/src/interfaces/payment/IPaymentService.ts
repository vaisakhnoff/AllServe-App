import { CreatePaymentOrderDto, VerifyPaymentDto } from "../../dto/payment/payment.dto";
import { IInvoice } from "../../models/invoice.model";
import { IPayment } from "../../models/payment.model";

export interface PaymentOrderResult {
  payment: IPayment;
  razorpayKeyId: string;
  razorpayOrderId: string;
  amount: number;
  currency: "INR";
}

export interface PaymentVerificationResult {
  payment: IPayment;
  invoice: IInvoice;
}

export interface IPaymentService {
  createOrder(customerId: string, dto: CreatePaymentOrderDto): Promise<PaymentOrderResult>;
  verifyPayment(customerId: string, dto: VerifyPaymentDto): Promise<PaymentVerificationResult>;
  refundToWallet(customerId: string, invoiceId: string): Promise<IInvoice>;
}
