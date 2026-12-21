import { NextFunction, Response } from "express";
import { notificationQuerySchema } from "../../dto/notification/notification.dto";
import { INotificationService } from "../../interfaces/notification/INotificationService";
import { AuthRequest } from "../../shared/interfaces/AuthRequest";
import { sendSuccess } from "../../shared/utils/response";

export class NotificationController {
  constructor(private readonly service: INotificationService) {}
  async list(req: AuthRequest, res: Response, next: NextFunction) { try { const q = notificationQuerySchema.parse(req.query); sendSuccess(res, await this.service.list(req.user!.id, q.page, q.limit)); } catch (err) { next(err); } }
  async unreadCount(req: AuthRequest, res: Response, next: NextFunction) { try { sendSuccess(res, { count: await this.service.unreadCount(req.user!.id) }); } catch (err) { next(err); } }
  async markRead(req: AuthRequest, res: Response, next: NextFunction) { try { sendSuccess(res, await this.service.markRead(req.params.id as string, req.user!.id)); } catch (err) { next(err); } }
  async markAllRead(req: AuthRequest, res: Response, next: NextFunction) { try { await this.service.markAllRead(req.user!.id); sendSuccess(res, null, "Notifications marked as read"); } catch (err) { next(err); } }
}
