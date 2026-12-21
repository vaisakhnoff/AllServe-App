import { RequestHandler, Router } from "express";
import { AnalyticsController } from "../../controllers/analytics/analytics.controller";
import { authMiddleware } from "../../shared/middleware/authMiddleware";
import { authorize } from "../../shared/middleware/roleMiddleware";
import { requireProviderStatus } from "../../shared/middleware/providerStatusMiddleware";
import { Role } from "../../shared/enums/role.enum";
import { ApplicationStatus } from "../../shared/enums/application-status.enum";

export function createAnalyticsRouter(controller: AnalyticsController): Router {
  const router = Router();
  const auth = authMiddleware as RequestHandler;
  router.get("/admin", auth, authorize(Role.ADMIN) as RequestHandler, controller.admin.bind(controller));
  router.get("/provider", auth, authorize(Role.PROVIDER) as RequestHandler, requireProviderStatus(ApplicationStatus.APPROVED) as RequestHandler, controller.provider.bind(controller));
  return router;
}
