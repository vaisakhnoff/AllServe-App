import { INotificationRepository, NotificationQueryResult } from "../interfaces/notification/INotificationRepository";
import { INotification, NotificationModel } from "../models/notification.model";

export class NotificationRepository implements INotificationRepository {
  async create(data: Partial<INotification>): Promise<INotification> { return new NotificationModel(data).save(); }
  async findByUser(userId: string, page = 1, limit = 20): Promise<NotificationQueryResult> {
    const filter = { userId };
    const [items, total] = await Promise.all([
      NotificationModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).exec(),
      NotificationModel.countDocuments(filter).exec(),
    ]);
    return { items, total, page, limit };
  }
  async countUnread(userId: string): Promise<number> { return NotificationModel.countDocuments({ userId, isRead: false }).exec(); }
  async markRead(id: string, userId: string): Promise<INotification | null> { return NotificationModel.findOneAndUpdate({ _id: id, userId }, { isRead: true }, { new: true }).exec(); }
  async markAllRead(userId: string): Promise<void> { await NotificationModel.updateMany({ userId, isRead: false }, { isRead: true }).exec(); }
}
