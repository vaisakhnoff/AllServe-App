import { IPaymentRepository } from "../interfaces/payment/IPaymentRepository";
import { IPayment, PaymentModel, PaymentStatus } from "../models/payment.model";

export class PaymentRepository implements IPaymentRepository {
  async create(data: Partial<IPayment>): Promise<IPayment> {
    return new PaymentModel(data).save();
  }

  async findById(id: string): Promise<IPayment | null> {
    return PaymentModel.findById(id).exec();
  }

  async findByRazorpayOrderId(razorpayOrderId: string): Promise<IPayment | null> {
    return PaymentModel.findOne({ razorpayOrderId }).exec();
  }

  async findByRazorpayPaymentId(razorpayPaymentId: string): Promise<IPayment | null> {
    return PaymentModel.findOne({ razorpayPaymentId }).exec();
  }

  async findActiveByInvoiceId(invoiceId: string): Promise<IPayment | null> {
    return PaymentModel.findOne({ invoiceId, status: { $in: ["created", "paid"] } })
      .sort({ createdAt: -1 })
      .exec();
  }

  async update(id: string, data: Partial<IPayment>): Promise<IPayment | null> {
    return PaymentModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async updateIfStatus(id: string, status: PaymentStatus, data: Partial<IPayment>): Promise<IPayment | null> {
    return PaymentModel.findOneAndUpdate({ _id: id, status }, data, { new: true }).exec();
  }
}
