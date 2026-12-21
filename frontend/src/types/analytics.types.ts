export interface AdminAnalytics {
  revenue: { revenue: number; commission: number; invoices: number };
  ordersByStatus: { _id: string; count: number }[];
  topProviders: { _id: string; name?: string; businessName?: string; orders: number }[];
  topCategories: { _id: string; name?: string; orders: number }[];
  registrations: { _id: string; users: number }[];
  totals: { users: number; providers: number };
}
export interface ProviderAnalytics {
  earnings: { gross: number; commission: number; invoices: number };
  ordersByStatus: { _id: string; count: number }[];
  completionRate: number;
  servicePerformance: { _id: string; name?: string; orders: number }[];
  rating: { rating: number; ratingCount: number };
}
