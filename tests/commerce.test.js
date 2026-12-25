import { describe, it, expect } from "vitest";
import crypto from "crypto";
import { hashPassword, verifyPassword, hashToken } from "../lib/auth.js";
import { validateDeliveryPostalCode } from "../lib/services/order-service.js";
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "../lib/services/razorpay.js";
import { formatPrice } from "../lib/format.js";

describe("Authentication & Security Helpers", () => {
  it("hashes and verifies passwords with bcrypt", async () => {
    const hash = await hashPassword("CookieSecret123!");
    expect(hash).not.toBe("CookieSecret123!");
    expect(await verifyPassword("CookieSecret123!", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  }, 15000);

  it("produces deterministic sha256 token hashes", () => {
    const t1 = hashToken("abc123");
    const t2 = hashToken("abc123");
    expect(t1).toBe(t2);
    expect(t1).toHaveLength(64);
  });
});

describe("Checkout & Pincode Validation", () => {
  it("accepts valid postal codes and rejects 000-prefixed or invalid codes", () => {
    expect(validateDeliveryPostalCode("400001").serviceable).toBe(true);
    expect(validateDeliveryPostalCode("10013").serviceable).toBe(true);
    expect(validateDeliveryPostalCode("000111").serviceable).toBe(false);
    expect(validateDeliveryPostalCode("12").serviceable).toBe(false);
  });

  it("formats INR prices accurately", () => {
    expect(formatPrice(24900, "INR")).toContain("249");
  });
});

describe("Razorpay Signature Verification", () => {
  it("validates test-mode signature when placeholder credentials are used", () => {
    process.env.RAZORPAY_KEY_ID = "rzp_test_placeholder";
    process.env.RAZORPAY_KEY_SECRET = "rzp_test_secret_placeholder";

    expect(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: "order_test_1",
        razorpayPaymentId: "pay_test_1",
        razorpaySignature: "test_verified_signature",
      })
    ).toBe(true);

    expect(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: "order_test_1",
        razorpayPaymentId: "pay_test_1",
        razorpaySignature: "tampered_sig",
      })
    ).toBe(false);
  });

  it("validates real HMAC-SHA256 Razorpay payment and webhook signatures", () => {
    process.env.RAZORPAY_KEY_ID = "rzp_test_realkey";
    process.env.RAZORPAY_KEY_SECRET = "super_secret_key";
    process.env.RAZORPAY_WEBHOOK_SECRET = "webhook_secret_key";

    const sig = crypto
      .createHmac("sha256", "super_secret_key")
      .update("order_123|pay_456")
      .digest("hex");

    expect(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: "order_123",
        razorpayPaymentId: "pay_456",
        razorpaySignature: sig,
      })
    ).toBe(true);

    const payload = JSON.stringify({ event: "payment.captured" });
    const whSig = crypto
      .createHmac("sha256", "webhook_secret_key")
      .update(payload)
      .digest("hex");

    expect(verifyRazorpayWebhookSignature(payload, whSig)).toBe(true);
    expect(verifyRazorpayWebhookSignature(payload, "bad_sig")).toBe(false);
  });
});
