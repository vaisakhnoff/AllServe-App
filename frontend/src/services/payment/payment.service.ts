import api from "@/api";
import { API_ENDPOINTS } from "@/shared/routes";
import { ApiResponse } from "@/types/auth.types";
import {
  CreatePaymentOrderDto,
  PaymentOrderResult,
  PaymentVerificationResult,
  VerifyPaymentDto,
} from "@/types/payment.types";

export const paymentService = {
  createOrder: (dto: CreatePaymentOrderDto) =>
    api.post<ApiResponse<PaymentOrderResult>>(API_ENDPOINTS.PAYMENT_RAZORPAY_ORDER, dto),

  verify: (dto: VerifyPaymentDto) =>
    api.post<ApiResponse<PaymentVerificationResult>>(API_ENDPOINTS.PAYMENT_RAZORPAY_VERIFY, dto),
};
