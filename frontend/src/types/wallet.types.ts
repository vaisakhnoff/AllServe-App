export type WalletTransactionType = "credit" | "debit";

export interface WalletTransaction {
  _id: string;
  userId: string;
  amount: number;
  type: WalletTransactionType;
  reason: string;
  orderId?: string;
  invoiceId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WalletResponse {
  balance: number;
  transactions: WalletTransaction[];
  total: number;
  page: number;
  limit: number;
}
