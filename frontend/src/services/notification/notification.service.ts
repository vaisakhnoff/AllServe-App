import api from "@/api";
import { API_ENDPOINTS } from "@/shared/routes";
import { ApiResponse } from "@/types/auth.types";
import { Notification, NotificationList } from "@/types/notification.types";

export const notificationService = {
  list: (page = 1, limit = 20) => api.get<ApiResponse<NotificationList>>(API_ENDPOINTS.NOTIFICATIONS, { params: { page, limit } }),
  unreadCount: () => api.get<ApiResponse<{ count: number }>>(API_ENDPOINTS.NOTIFICATIONS_UNREAD),
  markRead: (id: string) => api.patch<ApiResponse<Notification>>(API_ENDPOINTS.NOTIFICATION_READ(id)),
  markAllRead: () => api.patch<ApiResponse<null>>(API_ENDPOINTS.NOTIFICATIONS_READ_ALL),
};
