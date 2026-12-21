import mongoose, { Document, Schema } from "mongoose";

export interface IReview extends Document {
  orderId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  providerId: mongoose.Types.ObjectId;
  serviceId?: mongoose.Types.ObjectId;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "ServiceOrder", required: true, unique: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    providerId: { type: Schema.Types.ObjectId, ref: "ProviderAccount", required: true, index: true },
    serviceId: { type: Schema.Types.ObjectId, ref: "Service", index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, minlength: 2, maxlength: 1000 },
  },
  { timestamps: true },
);

reviewSchema.index({ providerId: 1, createdAt: -1 });
reviewSchema.index({ serviceId: 1, createdAt: -1 });

export const ReviewModel = mongoose.model<IReview>("Review", reviewSchema);
