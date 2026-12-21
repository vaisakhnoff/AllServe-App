import mongoose, { ClientSession } from "mongoose";
import { IUserRepository } from "../../interfaces/user/IUserRepository";
import {
  IWalletService,
  WalletTransactionReferences,
} from "../../interfaces/wallet/IWalletService";
import { IWalletTransactionRepository } from "../../interfaces/wallet/IWalletTransactionRepository";
import { IWalletTransaction } from "../../models/walletTransaction.model";
import { BadRequestError, InternalServerError } from "../../shared/errors/HttpErrors";

export class WalletService implements IWalletService {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly transactionRepo: IWalletTransactionRepository,
  ) {}

  async creditWallet(
    userId: string,
    amount: number,
    references: WalletTransactionReferences,
    session?: ClientSession,
  ): Promise<IWalletTransaction> {
    return this.mutateWallet(userId, amount, "credit", references, session);
  }

  async debitWallet(
    userId: string,
    amount: number,
    references: WalletTransactionReferences,
    session?: ClientSession,
  ): Promise<IWalletTransaction> {
    return this.mutateWallet(userId, amount, "debit", references, session);
  }

  private async mutateWallet(
    userId: string,
    amount: number,
    type: "credit" | "debit",
    references: WalletTransactionReferences,
    session?: ClientSession,
  ): Promise<IWalletTransaction> {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestError("Wallet amount must be greater than zero");
    }
    if (!references.reason.trim()) {
      throw new BadRequestError("Wallet transaction reason is required");
    }

    if (session) {
      return this.mutateInSession(userId, amount, type, references, session);
    }

    const ownSession = await mongoose.startSession();
    let transaction: IWalletTransaction | undefined;
    try {
      await ownSession.withTransaction(async () => {
        transaction = await this.mutateInSession(userId, amount, type, references, ownSession);
      });
      if (!transaction) throw new InternalServerError("Wallet transaction was not created");
      return transaction;
    } finally {
      await ownSession.endSession();
    }
  }

  private async mutateInSession(
    userId: string,
    amount: number,
    type: "credit" | "debit",
    references: WalletTransactionReferences,
    session: ClientSession,
  ): Promise<IWalletTransaction> {
    const updatedUser = type === "credit"
      ? await this.userRepo.incrementWalletBalance(userId, amount, session)
      : await this.userRepo.decrementWalletBalance(userId, amount, session);

    if (!updatedUser) {
      throw new BadRequestError(
        type === "debit" ? "Insufficient wallet balance" : "User not found",
      );
    }

    return this.transactionRepo.create(
      {
        userId: updatedUser._id,
        amount,
        type,
        reason: references.reason,
        orderId: references.orderId as IWalletTransaction["orderId"],
        invoiceId: references.invoiceId as IWalletTransaction["invoiceId"],
      },
      session,
    );
  }
}
