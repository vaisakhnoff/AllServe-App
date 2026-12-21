import { INotification } from "../../models/notification.model";
import { Role } from "../../shared/enums/role.enum";

export interface NotificationQueryResult { items: INotification[]; total: number; page: number; limit: number; }
export interface INotificationRepository {
  create(data: Partial<INotification>): Promise<INotification>;
  findByUser(userId: string, page?: number, limit?: number): Promise<NotificationQueryResult>;
  countUnread(userId: string): Promise<number>;
  markRead(id: string, userId: string): Promise<INotification | null>;
  markAllRead(userId: string): Promise<void>;
}
