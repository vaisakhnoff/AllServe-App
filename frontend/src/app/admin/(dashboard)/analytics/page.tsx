"use client";

import { useEffect, useState } from "react";
import { BarChart3, Loader2, Users, IndianRupee } from "lucide-react";
import { analyticsService } from "@/services/analytics";
import { AdminAnalytics } from "@/types/analytics.types";
import { getErrorMessage } from "@/utils/errorHandler";

const currency = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { analyticsService.getAdmin().then((res) => setData(res.data.data)).catch((err) => setError(getErrorMessage(err) || "Unable to load analytics")); }, []);
  if (!data && !error) return <div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin text-indigo-600" /></div>;
  if (error) return <div className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</div>;
  if (!data) return null;
  const maxStatus = Math.max(...data.ordersByStatus.map((item) => item.count), 1);
  return <div className="space-y-6">
    <div><h1 className="text-3xl font-black text-slate-950">Analytics</h1><p className="mt-1 text-sm text-slate-500">Platform performance and transaction overview.</p></div>
    <div className="grid gap-4 md:grid-cols-4">
      {[{ label: "Revenue", value: currency(data.revenue.revenue), icon: IndianRupee }, { label: "Commission", value: currency(data.revenue.commission), icon: BarChart3 }, { label: "Users", value: data.totals.users, icon: Users }, { label: "Providers", value: data.totals.providers, icon: Users }].map(({ label, value, icon: Icon }) => <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><Icon size={19} className="text-indigo-600" /><p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-1 text-2xl font-black text-slate-950">{value}</p></div>)}
    </div>
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="mb-5 text-base font-black">Orders by status</h2><div className="space-y-4">{data.ordersByStatus.map((item) => <div key={item._id}><div className="mb-1 flex justify-between text-xs font-bold"><span className="capitalize text-slate-600">{item._id.replace(/_/g, " ")}</span><span>{item.count}</span></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-indigo-600" style={{ width: `${(item.count / maxStatus) * 100}%` }} /></div></div>)}</div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="mb-5 text-base font-black">Top categories</h2><div className="space-y-3">{data.topCategories.length ? data.topCategories.map((item) => <div key={item._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm"><span className="font-bold text-slate-700">{item.name || "Category"}</span><span className="font-black text-indigo-600">{item.orders} orders</span></div>) : <p className="text-sm text-slate-500">No category data yet.</p>}</div></section>
    </div>
  </div>;
}
