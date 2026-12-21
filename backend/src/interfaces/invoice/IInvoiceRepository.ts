import { ClientSession } from "mongoose";
import { IInvoice } from "../../models/invoice.model";

export interface IInvoiceRepository {
  create(data: Partial<IInvoice>): Promise<IInvoice>;
  findById(id: string): Promise<IInvoice | null>;
  findByOrderId(orderId: string): Promise<IInvoice | null>;
  update(id: string, data: Partial<IInvoice>): Promise<IInvoice | null>;
  claimForRefund(id: string, customerId: string, session?: ClientSession): Promise<IInvoice | null>;
}
