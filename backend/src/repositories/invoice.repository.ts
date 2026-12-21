import { ClientSession } from "mongoose";
import { IInvoiceRepository } from "../interfaces/invoice/IInvoiceRepository";
import { InvoiceModel, IInvoice } from "../models/invoice.model";

export class InvoiceRepository implements IInvoiceRepository {
  async create(data: Partial<IInvoice>): Promise<IInvoice> {
    return new InvoiceModel(data).save();
  }

  async findById(id: string): Promise<IInvoice | null> {
    return InvoiceModel.findById(id)
      .populate("orderId", "orderId deliveryModel status")
      .populate("providerId", "name businessName")
      .populate("customerId", "name email")
      .exec();
  }

  async findByOrderId(orderId: string): Promise<IInvoice | null> {
    return InvoiceModel.findOne({ orderId }).exec();
  }

  async update(id: string, data: Partial<IInvoice>): Promise<IInvoice | null> {
    return InvoiceModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async claimForRefund(id: string, customerId: string, session?: ClientSession): Promise<IInvoice | null> {
    return InvoiceModel.findOneAndUpdate(
      { _id: id, customerId, paymentStatus: "paid_online" },
      {
        $set: {
          paymentStatus: "refunded",
          refundedAt: new Date(),
          refundMethod: "wallet",
        },
      },
      { new: true, session },
    ).exec();
  }
}
