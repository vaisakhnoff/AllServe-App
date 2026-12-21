import { ClientSession } from "mongoose";
import { IWalletTransactionRepository } from "../interfaces/wallet/IWalletTransactionRepository";
import { IWalletTransaction, WalletTransactionModel } from "../models/walletTransaction.model";

export class WalletTransactionRepository implements IWalletTransactionRepository {
  async create(data: Partial<IWalletTransaction>, session?: ClientSession): Promise<IWalletTransaction> {
    const transaction = new WalletTransactionModel(data);
    return transaction.save({ session });
  }

  async findByUserId(userId: string, page = 1, limit = 50): Promise<{
    items: IWalletTransaction[];
    total: number;
  }> {
    const filter = { userId };
    const [items, total] = await Promise.all([
      WalletTransactionModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      WalletTransactionModel.countDocuments(filter).exec(),
    ]);
    return { items, total };
  }
}
