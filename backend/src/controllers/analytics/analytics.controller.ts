import { NextFunction, Response } from "express";
import { analyticsQuerySchema } from "../../dto/analytics/analytics.dto";
import { IAnalyticsService } from "../../interfaces/analytics/IAnalyticsService";
import { AuthRequest } from "../../shared/interfaces/AuthRequest";
import { sendSuccess } from "../../shared/utils/response";

export class AnalyticsController {
  constructor(private readonly service: IAnalyticsService) {}
  async admin(req: AuthRequest, res: Response, next: NextFunction) { try { sendSuccess(res, await this.service.getAdminAnalytics(analyticsQuerySchema.parse(req.query))); } catch (err) { next(err); } }
  async provider(req: AuthRequest, res: Response, next: NextFunction) { try { sendSuccess(res, await this.service.getProviderAnalytics(req.user!.id, analyticsQuerySchema.parse(req.query))); } catch (err) { next(err); } }
}
