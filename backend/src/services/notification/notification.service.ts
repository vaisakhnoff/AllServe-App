import { INotificationService, CreateNotificationInput } from "../../interfaces/notification/INotificationService";
import { INotificationRepository, NotificationQueryResult } from "../../interfaces/notification/INotificationRepository";
import { INotification } from "../../models/notification.model";
import mongoose from "mongoose";
import { NotFoundError } from "../../shared/errors/HttpErrors";

export class NotificationService implements INotificationService {
  constructor(private readonly repo: INotificationRepository) {}

  async create(input: CreateNotificationInput): Promise<INotification> {
    const notification = await this.repo.create({
      ...input,
      userId: new mongoose.Types.ObjectId(input.userId),
    });
    try {
      const { getIo } = await import("../../socket/io");
      getIo().to(`user:${input.userId}`).emit("notification:new", notification);
    } catch { /* Socket is optional for persisted notifications. */ }
    return notification;
  }
  async list(userId: string, page: number, limit: number): Promise<NotificationQueryResult> { return this.repo.findByUser(userId, page, limit); }
  async unreadCount(userId: string): Promise<number> { return this.repo.countUnread(userId); }
  async markRead(id: string, userId: string): Promise<INotification> {
    const notification = await this.repo.markRead(id, userId);
    if (!notification) throw new NotFoundError("Notification not found");
    return notification;
  }
  async markAllRead(userId: string): Promise<void> { await this.repo.markAllRead(userId); }
}
