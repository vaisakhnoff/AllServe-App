import { NextFunction, Response } from "express";
import { createPaymentOrderSchema, verifyPaymentSchema } from "../../dto/payment/payment.dto";
import { IPaymentService } from "../../interfaces/payment/IPaymentService";
import { AuthRequest } from "../../shared/interfaces/AuthRequest";
import { StatusCodes } from "../../shared/constants/statusCodes";
import { sendSuccess } from "../../shared/utils/response";

export class PaymentController {
  constructor(private readonly service: IPaymentService) {}

  async createOrder(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = createPaymentOrderSchema.parse(req.body);
      const data = await this.service.createOrder(req.user!.id, dto);
      sendSuccess(res, data, "Razorpay order created", StatusCodes.CREATED);
    } catch (err) { next(err); }
  }

  async verify(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = verifyPaymentSchema.parse(req.body);
      const data = await this.service.verifyPayment(req.user!.id, dto);
      sendSuccess(res, data, "Payment verified");
    } catch (err) { next(err); }
  }

  async refundToWallet(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await this.service.refundToWallet(req.user!.id, req.params.id as string);
      sendSuccess(res, data, "Refund credited to wallet");
    } catch (err) { next(err); }
  }
}
