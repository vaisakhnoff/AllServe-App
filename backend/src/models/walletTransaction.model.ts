import mongoose, { ClientSession, Document, Schema } from "mongoose";

export type WalletTransactionType = "credit" | "debit";

export interface IWalletTransaction extends Document {
  userId: mongoose.Types.ObjectId;
  amount: number;
  type: WalletTransactionType;
  reason: string;
  orderId?: mongoose.Types.ObjectId;
  invoiceId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const walletTransactionSchema = new Schema<IWalletTransaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true, min: 0.01 },
    type: { type: String, enum: ["credit", "debit"], required: true },
    reason: { type: String, required: true, trim: true },
    orderId: { type: Schema.Types.ObjectId, ref: "ServiceOrder", index: true },
    invoiceId: { type: Schema.Types.ObjectId, ref: "Invoice", index: true },
  },
  { timestamps: true },
);

walletTransactionSchema.index({ userId: 1, createdAt: -1 });
walletTransactionSchema.index(
  { invoiceId: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: { invoiceId: { $exists: true }, type: "credit" },
  },
);

export const WalletTransactionModel = mongoose.model<IWalletTransaction>(
  "WalletTransaction",
  walletTransactionSchema,
);

export type WalletTransactionSession = ClientSession;
