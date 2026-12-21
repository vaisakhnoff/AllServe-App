import { BookingModel } from "../../models/booking.model";
import { InvoiceModel } from "../../models/invoice.model";
import { ServiceOrderModel } from "../../models/serviceOrder.model";
import { UserModel } from "../../models/user.model";
import { ProviderAccountModel } from "../../models/providerAccount.model";
import { IAnalyticsService } from "../../interfaces/analytics/IAnalyticsService";
import { AnalyticsQuery } from "../../dto/analytics/analytics.dto";

const dateFilter = (query: AnalyticsQuery) => {
  const createdAt: Record<string, Date> = {};
  if (query.from) createdAt.$gte = new Date(query.from);
  if (query.to) createdAt.$lte = new Date(query.to);
  return Object.keys(createdAt).length ? { createdAt } : {};
};

export class AnalyticsService implements IAnalyticsService {
  async getAdminAnalytics(query: AnalyticsQuery) {
    const filter = dateFilter(query);
    const [revenue, ordersByStatus, topProviders, topCategories, registrations, totalUsers, totalProviders] = await Promise.all([
      InvoiceModel.aggregate([{ $match: { ...filter, paymentStatus: { $in: ["paid_online", "paid_cash"] } } }, { $group: { _id: null, revenue: { $sum: "$total" }, commission: { $sum: "$platformCommission" }, invoices: { $sum: 1 } } }]),
      ServiceOrderModel.aggregate([{ $match: filter }, { $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      ServiceOrderModel.aggregate([{ $match: { ...filter, providerId: { $exists: true } } }, { $group: { _id: "$providerId", orders: { $sum: 1 } } }, { $sort: { orders: -1 } }, { $limit: 5 }, { $lookup: { from: "provideraccounts", localField: "_id", foreignField: "_id", as: "provider" } }, { $unwind: { path: "$provider", preserveNullAndEmptyArrays: true } }, { $project: { _id: 1, orders: 1, name: "$provider.name", businessName: "$provider.businessName" } }]),
      ServiceOrderModel.aggregate([{ $match: filter }, { $group: { _id: "$categoryId", orders: { $sum: 1 } } }, { $sort: { orders: -1 } }, { $limit: 5 }, { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "category" } }, { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } }, { $project: { _id: 1, orders: 1, name: "$category.name" } }]),
      UserModel.aggregate([{ $match: filter }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, users: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      UserModel.countDocuments(filter),
      ProviderAccountModel.countDocuments(filter),
    ]);
    return { revenue: revenue[0] || { revenue: 0, commission: 0, invoices: 0 }, ordersByStatus, topProviders, topCategories, registrations, totals: { users: totalUsers, providers: totalProviders } };
  }

  async getProviderAnalytics(providerId: string, query: AnalyticsQuery) {
    const filter = { ...dateFilter(query), providerId };
    const [earnings, ordersByStatus, servicePerformance, rating] = await Promise.all([
      InvoiceModel.aggregate([{ $match: { ...filter, paymentStatus: { $in: ["paid_online", "paid_cash"] } } }, { $group: { _id: null, gross: { $sum: "$total" }, commission: { $sum: "$platformCommission" }, invoices: { $sum: 1 } } }]),
      ServiceOrderModel.aggregate([{ $match: filter }, { $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      ServiceOrderModel.aggregate([{ $match: filter }, { $group: { _id: "$serviceId", orders: { $sum: 1 } } }, { $sort: { orders: -1 } }, { $limit: 5 }, { $lookup: { from: "services", localField: "_id", foreignField: "_id", as: "service" } }, { $unwind: { path: "$service", preserveNullAndEmptyArrays: true } }, { $project: { _id: 1, orders: 1, name: "$service.name" } }]),
      ProviderAccountModel.findById(providerId).select("rating ratingCount").lean(),
    ]);
    const total = ordersByStatus.reduce((sum, item) => sum + Number(item.count), 0);
    const completed = ordersByStatus.find((item) => item._id === "completed")?.count || 0;
    return { earnings: earnings[0] || { gross: 0, commission: 0, invoices: 0 }, ordersByStatus, completionRate: total ? Math.round((Number(completed) / total) * 100) : 0, servicePerformance, rating: rating || { rating: 0, ratingCount: 0 } };
  }
}
