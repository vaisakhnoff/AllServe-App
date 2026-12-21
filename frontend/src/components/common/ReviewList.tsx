"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Star } from "lucide-react";
import { reviewService } from "@/services/review";
import { Review } from "@/types/review.types";
import { getErrorMessage } from "@/utils/errorHandler";

export function ReviewList({ providerId, serviceId }: { providerId?: string; serviceId?: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const target = providerId
      ? reviewService.getByProvider(providerId)
      : serviceId
        ? reviewService.getByService(serviceId)
        : null;
    if (!target) { setLoading(false); return; }
    try {
      const response = await target;
      setReviews(response.data.data.items || []);
    } catch (err) {
      setError(getErrorMessage(err) || "Unable to load reviews");
    } finally { setLoading(false); }
  }, [providerId, serviceId]);

  useEffect(() => { void load(); }, [load]);

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-2xs">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-base font-extrabold text-slate-900">Customer reviews</h2>
        {reviews.length > 0 && <span className="text-xs font-bold text-slate-400">{reviews.length} shown</span>}
      </div>
      {loading ? <Loader2 className="animate-spin text-emerald-600" size={20} /> : error ? (
        <p className="text-sm text-slate-500">{error}</p>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-slate-500">No reviews yet.</p>
      ) : (
        <div className="space-y-5">
          {reviews.map((review) => {
            const author = typeof review.customerId === "object" ? review.customerId.name : "Customer";
            return <article key={review._id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold text-slate-900">{author}</p>
                <div className="flex items-center gap-0.5 text-amber-500">{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} fill={star <= review.rating ? "currentColor" : "none"} />)}</div>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{review.comment}</p>
              <p className="mt-2 text-[11px] text-slate-400">{new Date(review.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
            </article>;
          })}
        </div>
      )}
    </section>
  );
}
