import mongoose, { Document, Schema } from "mongoose";
import { Role } from "../shared/enums/role.enum";

export type NotificationType = "booking" | "payment" | "message" | "review" | "quotation" | "system";

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  role: Role;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  metadata?: Record<string, unknown>;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: Object.values(Role), required: true },
    type: { type: String, enum: ["booking", "payment", "message", "review", "quotation", "system"], required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, required: true, trim: true, maxlength: 500 },
    link: { type: String },
    metadata: { type: Schema.Types.Mixed },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export const NotificationModel = mongoose.model<INotification>("Notification", notificationSchema);
