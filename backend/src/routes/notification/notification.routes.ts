import { RequestHandler, Router } from "express";
import { NotificationController } from "../../controllers/notification/notification.controller";
import { authMiddleware } from "../../shared/middleware/authMiddleware";

export function createNotificationRouter(controller: NotificationController): Router {
  const router = Router();
  const guard = authMiddleware as RequestHandler;
  router.get("/", guard, controller.list.bind(controller));
  router.get("/unread-count", guard, controller.unreadCount.bind(controller));
  router.patch("/:id/read", guard, controller.markRead.bind(controller));
  router.patch("/read-all", guard, controller.markAllRead.bind(controller));
  return router;
}
