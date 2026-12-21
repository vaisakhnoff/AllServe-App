import api from "@/api";
import { API_ENDPOINTS } from "@/shared/routes";
import { ApiResponse } from "@/types/auth.types";
import { AdminAnalytics, ProviderAnalytics } from "@/types/analytics.types";
export const analyticsService = {
  getAdmin: () => api.get<ApiResponse<AdminAnalytics>>(API_ENDPOINTS.ANALYTICS_ADMIN),
  getProvider: () => api.get<ApiResponse<ProviderAnalytics>>(API_ENDPOINTS.ANALYTICS_PROVIDER),
};
