export type Payment = {
  id: string;
  bookingId: string;
  amount: string;
  date: string;
  method: string;
  status: string;
  type: string;
};

export interface PaymentRecord {
  _id: string;
  orderId: string;
  invoiceId: string;
  customerId: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amount: number;
  status: "created" | "paid" | "failed";
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentOrderDto {
  invoiceId: string;
}

export interface PaymentOrderResult {
  payment: PaymentRecord;
  razorpayKeyId: string;
  razorpayOrderId: string;
  amount: number;
  currency: "INR";
}

export interface VerifyPaymentDto {
  invoiceId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface PaymentVerificationResult {
  payment: PaymentRecord;
  invoice: import("@/types/order.types").Invoice;
}
