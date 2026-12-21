import { RequestHandler, Router } from "express";
import { PaymentController } from "../../controllers/payment/payment.controller";
import { Role } from "../../shared/enums/role.enum";
import { authMiddleware } from "../../shared/middleware/authMiddleware";
import { authorize } from "../../shared/middleware/roleMiddleware";

export function createPaymentRouter(controller: PaymentController): Router {
  const router = Router();
  const userGuard: RequestHandler[] = [
    authMiddleware as RequestHandler,
    authorize(Role.USER) as RequestHandler,
  ];

  router.post("/razorpay/order", ...userGuard, controller.createOrder.bind(controller));
  router.post("/razorpay/verify", ...userGuard, controller.verify.bind(controller));
  router.post("/:id/refund", ...userGuard, controller.refundToWallet.bind(controller));

  return router;
}
