import { IReview } from "../../models/review.model";

export interface IReviewRepository {
  create(data: Partial<IReview>): Promise<IReview>;
  findByOrderId(orderId: string): Promise<IReview | null>;
  findByProviderId(providerId: string, page?: number, limit?: number): Promise<{ items: IReview[]; total: number }>;
  findByServiceId(serviceId: string, page?: number, limit?: number): Promise<{ items: IReview[]; total: number }>;
  getProviderRating(providerId: string): Promise<{ average: number; count: number }>;
}
