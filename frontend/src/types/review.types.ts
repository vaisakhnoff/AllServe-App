export interface ReviewAuthor { _id: string; name: string; profileImage?: string; }
export interface Review {
  _id: string;
  orderId: string;
  customerId: string | ReviewAuthor;
  providerId: string | ReviewAuthor;
  serviceId?: string | { _id: string; name: string };
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}
export interface ReviewList { items: Review[]; total: number; page: number; limit: number; }
export interface CreateReviewDto { orderId: string; rating: number; comment: string; }
