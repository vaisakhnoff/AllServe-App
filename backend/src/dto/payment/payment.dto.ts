import { z } from "zod";

const objectIdField = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

export const createPaymentOrderSchema = z.object({
  invoiceId: objectIdField,
});

export const verifyPaymentSchema = z.object({
  invoiceId: objectIdField,
  razorpayOrderId: z.string().trim().min(1, "Razorpay order id is required"),
  razorpayPaymentId: z.string().trim().min(1, "Razorpay payment id is required"),
  razorpaySignature: z.string().trim().min(1, "Razorpay signature is required"),
});

export const refundInvoiceParamsSchema = z.object({
  invoiceId: objectIdField,
});

export type CreatePaymentOrderDto = z.infer<typeof createPaymentOrderSchema>;
export type VerifyPaymentDto = z.infer<typeof verifyPaymentSchema>;
