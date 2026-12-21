import { CreateReviewDto } from "../../dto/review/review.dto";
import { IReview } from "../../models/review.model";

export interface ReviewListResult {
  items: IReview[];
  total: number;
  page: number;
  limit: number;
}

export interface IReviewService {
  create(customerId: string, dto: CreateReviewDto): Promise<IReview>;
  getByProvider(providerId: string, page: number, limit: number): Promise<ReviewListResult>;
  getByService(serviceId: string, page: number, limit: number): Promise<ReviewListResult>;
}
