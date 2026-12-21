import { RequestHandler, Router } from "express";
import { ReviewController } from "../../controllers/review/review.controller";
import { authMiddleware } from "../../shared/middleware/authMiddleware";
import { authorize } from "../../shared/middleware/roleMiddleware";
import { Role } from "../../shared/enums/role.enum";

export function createReviewRouter(controller: ReviewController): Router {
  const router = Router();
  const userGuard: RequestHandler[] = [
    authMiddleware as RequestHandler,
    authorize(Role.USER) as RequestHandler,
  ];

  router.post("/", ...userGuard, controller.create.bind(controller));
  router.get("/provider/:providerId", controller.getByProvider.bind(controller));
  router.get("/service/:serviceId", controller.getByService.bind(controller));
  return router;
}
