export type NotificationType = "booking" | "payment" | "message" | "review" | "quotation" | "system";
export interface Notification {
  _id: string;
  userId: string;
  role: string;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  metadata?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}
export interface NotificationList { items: Notification[]; total: number; page: number; limit: number; }
