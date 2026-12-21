import { IReviewRepository } from "../interfaces/review/IReviewRepository";
import { IReview, ReviewModel } from "../models/review.model";

export class ReviewRepository implements IReviewRepository {
  async create(data: Partial<IReview>): Promise<IReview> {
    return new ReviewModel(data).save();
  }

  async findByOrderId(orderId: string): Promise<IReview | null> {
    return ReviewModel.findOne({ orderId }).exec();
  }

  private async findPage(filter: Record<string, unknown>, page = 1, limit = 10) {
    const [items, total] = await Promise.all([
      ReviewModel.find(filter)
        .populate("customerId", "name profileImage")
        .populate("providerId", "name businessName")
        .populate("serviceId", "name")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      ReviewModel.countDocuments(filter).exec(),
    ]);
    return { items, total };
  }

  async findByProviderId(providerId: string, page = 1, limit = 10) {
    return this.findPage({ providerId }, page, limit);
  }

  async findByServiceId(serviceId: string, page = 1, limit = 10) {
    return this.findPage({ serviceId }, page, limit);
  }

  async getProviderRating(providerId: string) {
    const [result] = await ReviewModel.aggregate<{ average: number; count: number }>([
      { $match: { providerId } },
      { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    return { average: result ? Math.round(result.average * 100) / 100 : 0, count: result?.count ?? 0 };
  }
}
