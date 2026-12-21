import { INotification, NotificationType } from "../../models/notification.model";
import { Role } from "../../shared/enums/role.enum";
import { NotificationQueryResult } from "./INotificationRepository";

export interface CreateNotificationInput {
  userId: string;
  role: Role;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  metadata?: Record<string, unknown>;
}
export interface INotificationService {
  create(input: CreateNotificationInput): Promise<INotification>;
  list(userId: string, page: number, limit: number): Promise<NotificationQueryResult>;
  unreadCount(userId: string): Promise<number>;
  markRead(id: string, userId: string): Promise<INotification>;
  markAllRead(userId: string): Promise<void>;
}
