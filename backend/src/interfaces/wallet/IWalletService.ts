import { ClientSession } from "mongoose";
import { IWalletTransaction } from "../../models/walletTransaction.model";

export interface WalletTransactionReferences {
  reason: string;
  orderId?: string;
  invoiceId?: string;
}

export interface IWalletService {
  creditWallet(
    userId: string,
    amount: number,
    references: WalletTransactionReferences,
    session?: ClientSession,
  ): Promise<IWalletTransaction>;
  debitWallet(
    userId: string,
    amount: number,
    references: WalletTransactionReferences,
    session?: ClientSession,
  ): Promise<IWalletTransaction>;
}
