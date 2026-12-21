import mongoose, { Document, Schema } from "mongoose";

export type PaymentStatus = "created" | "paid" | "failed";

export interface IPayment extends Document {
  orderId: mongoose.Types.ObjectId;
  invoiceId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  /** Invoice amount in major currency units (INR). */
  amount: number;
  status: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "ServiceOrder", required: true, index: true },
    invoiceId: { type: Schema.Types.ObjectId, ref: "Invoice", required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    razorpayOrderId: { type: String, required: true, unique: true, index: true },
    razorpayPaymentId: { type: String, sparse: true, unique: true },
    razorpaySignature: { type: String },
    amount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["created", "paid", "failed"], required: true, default: "created", index: true },
  },
  { timestamps: true },
);

paymentSchema.index({ invoiceId: 1, status: 1 });
paymentSchema.index({ customerId: 1, status: 1 });

export const PaymentModel = mongoose.model<IPayment>("Payment", paymentSchema);
