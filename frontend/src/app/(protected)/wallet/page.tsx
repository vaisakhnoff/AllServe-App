"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, CreditCard, Loader2, RefreshCw, WalletCards } from "lucide-react";
import toast from "react-hot-toast";
import { walletService } from "@/services/wallet";
import { WalletResponse, WalletTransaction } from "@/types/wallet.types";
import { getErrorMessage } from "@/utils/errorHandler";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

function TransactionRow({ transaction }: { transaction: WalletTransaction }) {
  const isCredit = transaction.type === "credit";
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] py-4 last:border-0">
      <div className="flex min-w-0 items-center gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isCredit ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
          {isCredit ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[var(--text-primary)]">{transaction.reason}</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">{formatDate(transaction.createdAt)}</p>
        </div>
      </div>
      <p className={`shrink-0 text-sm font-black ${isCredit ? "text-emerald-600" : "text-rose-600"}`}>
        {isCredit ? "+" : "-"}{formatCurrency(transaction.amount)}
      </p>
    </div>
  );
}

export default function WalletPage() {
  const [wallet, setWallet] = useState<WalletResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadWallet = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    try {
      const response = await walletService.getWallet();
      setWallet(response.data.data);
    } catch (error) {
      toast.error(getErrorMessage(error) || "Unable to load wallet");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void loadWallet(); }, [loadWallet]);

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 size={30} className="animate-spin text-[var(--primary)]" /></div>;
  }

  return (
    <div className="mx-auto max-w-5xl pb-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--primary)]">Refund wallet</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-[var(--text-primary)]">Wallet</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">Refunds from paid orders appear here.</p>
        </div>
        <button
          type="button"
          onClick={() => void loadWallet(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] shadow-sm disabled:opacity-60"
        >
          <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      <section className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white shadow-lg shadow-emerald-700/20">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-emerald-100">Available balance</p>
            <p className="mt-3 text-4xl font-black tracking-tight">{formatCurrency(wallet?.balance || 0)}</p>
            <p className="mt-2 text-xs text-emerald-100">Wallet balance is reserved for refunds.</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15"><WalletCards size={25} /></div>
        </div>
      </section>

      <section className="rounded-3xl border border-[var(--border)] bg-white p-6 shadow-sm">
        <div className="mb-2 flex items-center gap-2">
          <CreditCard size={18} className="text-[var(--primary)]" />
          <h2 className="text-lg font-black text-[var(--text-primary)]">Transaction history</h2>
        </div>
        {!wallet?.transactions.length ? (
          <div className="py-12 text-center">
            <p className="font-bold text-[var(--text-primary)]">No wallet transactions yet</p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">Refunds will appear here after processing.</p>
          </div>
        ) : (
          wallet.transactions.map((transaction) => <TransactionRow key={transaction._id} transaction={transaction} />)
        )}
      </section>
    </div>
  );
}
