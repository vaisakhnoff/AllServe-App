import { NextFunction, Response } from "express";
import { createReviewSchema, reviewQuerySchema } from "../../dto/review/review.dto";
import { IReviewService } from "../../interfaces/review/IReviewService";
import { AuthRequest } from "../../shared/interfaces/AuthRequest";
import { sendSuccess } from "../../shared/utils/response";
import { StatusCodes } from "../../shared/constants/statusCodes";

export class ReviewController {
  constructor(private readonly service: IReviewService) {}

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const dto = createReviewSchema.parse(req.body);
      const review = await this.service.create(req.user!.id, dto);
      sendSuccess(res, review, "Review submitted", StatusCodes.CREATED);
    } catch (err) { next(err); }
  }

  async getByProvider(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const query = reviewQuerySchema.parse(req.query);
      const data = await this.service.getByProvider(req.params.providerId as string, query.page, query.limit);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  }

  async getByService(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const query = reviewQuerySchema.parse(req.query);
      const data = await this.service.getByService(req.params.serviceId as string, query.page, query.limit);
      sendSuccess(res, data);
    } catch (err) { next(err); }
  }
}
