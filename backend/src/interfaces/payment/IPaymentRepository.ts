import { IPayment, PaymentStatus } from "../../models/payment.model";

export interface IPaymentRepository {
  create(data: Partial<IPayment>): Promise<IPayment>;
  findById(id: string): Promise<IPayment | null>;
  findByRazorpayOrderId(razorpayOrderId: string): Promise<IPayment | null>;
  findByRazorpayPaymentId(razorpayPaymentId: string): Promise<IPayment | null>;
  findActiveByInvoiceId(invoiceId: string): Promise<IPayment | null>;
  update(id: string, data: Partial<IPayment>): Promise<IPayment | null>;
  updateIfStatus(id: string, status: PaymentStatus, data: Partial<IPayment>): Promise<IPayment | null>;
}
