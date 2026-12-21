import { Role } from "../../shared/enums/role.enum";
import { IInvoice } from "../../models/invoice.model";
import { IWalletTransaction } from "../../models/walletTransaction.model";

export interface RefundResult {
  invoice: IInvoice;
  transaction: IWalletTransaction;
  gatewayRefundProcessed: false;
}

export interface IRefundService {
  refundInvoice(invoiceId: string, actorId: string, actorRole: Role): Promise<RefundResult>;
}
