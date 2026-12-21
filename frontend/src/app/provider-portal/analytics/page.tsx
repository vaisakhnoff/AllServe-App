"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Star, TrendingUp } from "lucide-react";
import { ProviderPortalShell } from "@/components/provider/ProviderPortalShell";
import { analyticsService } from "@/services/analytics";
import { ProviderAnalytics } from "@/types/analytics.types";
import { getErrorMessage } from "@/utils/errorHandler";

const currency = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);

export default function ProviderAnalyticsPage() {
  const [data, setData] = useState<ProviderAnalytics | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { analyticsService.getProvider().then((res) => setData(res.data.data)).catch((err) => setError(getErrorMessage(err) || "Unable to load analytics")); }, []);
  return <ProviderPortalShell>{!data && !error ? <div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin text-indigo-600" /></div> : error ? <div className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</div> : data ? <div className="space-y-6"><div><p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Provider portal</p><h1 className="mt-1 text-3xl font-black">Performance analytics</h1><p className="mt-1 text-sm text-slate-500">Track earnings, completion, ratings, and services.</p></div><div className="grid gap-4 md:grid-cols-4">{[{ label: "Gross earnings", value: currency(data.earnings.gross), icon: TrendingUp }, { label: "Paid invoices", value: data.earnings.invoices, icon: CheckCircle2 }, { label: "Completion rate", value: `${data.completionRate}%`, icon: CheckCircle2 }, { label: "Rating", value: `${data.rating.rating || 0} (${data.rating.ratingCount || 0})`, icon: Star }].map(({ label, value, icon: Icon }) => <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><Icon size={18} className="text-indigo-600" /><p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-1 text-2xl font-black text-slate-950">{value}</p></div>)}</div><section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="mb-5 text-base font-black">Most booked services</h2><div className="space-y-3">{data.servicePerformance.length ? data.servicePerformance.map((item) => <div key={item._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm"><span className="font-bold text-slate-700">{item.name || "Service"}</span><span className="font-black text-indigo-600">{item.orders} orders</span></div>) : <p className="text-sm text-slate-500">No service data yet.</p>}</div></section></div> : null}</ProviderPortalShell>;
}
