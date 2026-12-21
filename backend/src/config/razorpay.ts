import Razorpay from "razorpay";
import { env } from "./env";

/**
 * Razorpay is optional during local development. Payment routes fail with a
 * clear configuration error until test keys are supplied.
 */
export const razorpayClient = env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET
  ? new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    })
  : null;

export const razorpayKeyId = env.RAZORPAY_KEY_ID ?? "";
