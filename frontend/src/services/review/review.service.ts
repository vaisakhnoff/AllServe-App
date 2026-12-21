import api from "@/api";
import { API_ENDPOINTS } from "@/shared/routes";
import { ApiResponse } from "@/types/auth.types";
import { CreateReviewDto, ReviewList } from "@/types/review.types";

export const reviewService = {
  create: (dto: CreateReviewDto) => api.post<ApiResponse<unknown>>(API_ENDPOINTS.REVIEWS, dto),
  getByProvider: (providerId: string, page = 1, limit = 10) =>
    api.get<ApiResponse<ReviewList>>(API_ENDPOINTS.REVIEWS_BY_PROVIDER(providerId), { params: { page, limit } }),
  getByService: (serviceId: string, page = 1, limit = 10) =>
    api.get<ApiResponse<ReviewList>>(API_ENDPOINTS.REVIEWS_BY_SERVICE(serviceId), { params: { page, limit } }),
};
