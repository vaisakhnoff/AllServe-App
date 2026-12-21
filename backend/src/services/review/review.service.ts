import { CreateReviewDto } from "../../dto/review/review.dto";
import { IReviewRepository } from "../../interfaces/review/IReviewRepository";
import { IReviewService, ReviewListResult } from "../../interfaces/review/IReviewService";
import { IServiceOrderRepository } from "../../interfaces/service-order/IServiceOrderRepository";
import { IProviderRepository } from "../../interfaces/provider/IProviderRepository";
import { INotificationService } from "../../interfaces/notification/INotificationService";
import { IReview } from "../../models/review.model";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "../../shared/errors/HttpErrors";
import { Role } from "../../shared/enums/role.enum";

const extractId = (value: unknown) => {
  if (value && typeof value === "object" && "_id" in (value as Record<string, unknown>)) {
    return String((value as { _id: unknown })._id);
  }
  return String(value);
};

export class ReviewService implements IReviewService {
  constructor(
    private readonly repo: IReviewRepository,
    private readonly orderRepo: IServiceOrderRepository,
    private readonly providerRepo: IProviderRepository,
    private readonly notificationService: INotificationService,
  ) {}

  async create(customerId: string, dto: CreateReviewDto): Promise<IReview> {
    const order = await this.orderRepo.findById(dto.orderId);
    if (!order) throw new NotFoundError("Order not found");
    if (extractId(order.customerId) !== customerId) throw new ForbiddenError("Unauthorized");
    if (order.status !== "completed") throw new BadRequestError("Only completed orders can be reviewed");
    if (!order.providerId) throw new BadRequestError("Order has no provider to review");
    if (order.reviewId) throw new ConflictError("This order has already been reviewed");
    if (await this.repo.findByOrderId(dto.orderId)) throw new ConflictError("This order has already been reviewed");

    const review = await this.repo.create({
      orderId: order._id,
      customerId: order.customerId,
      providerId: order.providerId,
      serviceId: order.serviceId,
      rating: dto.rating,
      comment: dto.comment,
    });

    const updatedOrder = await this.orderRepo.update(dto.orderId, { reviewId: review._id });
    if (!updatedOrder) throw new NotFoundError("Order not found");

    const providerId = extractId(order.providerId);
    const rating = await this.repo.getProviderRating(providerId);
    await this.providerRepo.updateAccount(providerId, { rating: rating.average, ratingCount: rating.count });
    await this.notificationService.create({
      userId: providerId,
      role: Role.PROVIDER,
      type: "review",
      title: "New customer review",
      body: `A customer left a ${dto.rating}-star review for your service.`,
      link: `/provider-portal/dashboard`,
      metadata: { reviewId: String(review._id), orderId: dto.orderId },
    });

    return review;
  }

  async getByProvider(providerId: string, page: number, limit: number): Promise<ReviewListResult> {
    const result = await this.repo.findByProviderId(providerId, page, limit);
    return { ...result, page, limit };
  }

  async getByService(serviceId: string, page: number, limit: number): Promise<ReviewListResult> {
    const result = await this.repo.findByServiceId(serviceId, page, limit);
    return { ...result, page, limit };
  }
}
