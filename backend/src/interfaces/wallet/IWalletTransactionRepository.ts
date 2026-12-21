import { ClientSession } from "mongoose";
import { IWalletTransaction } from "../../models/walletTransaction.model";

export interface IWalletTransactionRepository {
  create(data: Partial<IWalletTransaction>, session?: ClientSession): Promise<IWalletTransaction>;
  findByUserId(userId: string, page?: number, limit?: number): Promise<{
    items: IWalletTransaction[];
    total: number;
  }>;
}
