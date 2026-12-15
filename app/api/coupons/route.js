import { z } from "zod";
import prisma from "@/lib/prisma";
import { ok, handleApiError, AppError } from "@/lib/api-response";

const validateCouponSchema = z.object({
  code: z.string().trim().min(1).max(40),
  subtotalCents: z.number().int().min(0),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const { code, subtotalCents } = validateCouponSchema.parse(body);

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon || !coupon.isActive) {
      throw new AppError("Coupon code is not valid", 404, "INVALID_COUPON");
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      throw new AppError("Coupon has expired", 400, "COUPON_EXPIRED");
    }
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      throw new AppError("Coupon usage limit reached", 400, "COUPON_LIMIT_REACHED");
    }
    if (subtotalCents < coupon.minOrderCents) {
      throw new AppError(
        `Minimum order of ₹${(coupon.minOrderCents / 100).toFixed(0)} required`,
        400,
        "MIN_ORDER_NOT_MET"
      );
    }

    let discountCents =
      coupon.discountType === "PERCENTAGE"
        ? Math.round((subtotalCents * coupon.discountValue) / 100)
        : coupon.discountValue;

    if (coupon.maxDiscountCents) {
      discountCents = Math.min(discountCents, coupon.maxDiscountCents);
    }
    discountCents = Math.min(discountCents, subtotalCents);

    return ok({
      valid: true,
      code: coupon.code,
      discountCents,
      description: coupon.description,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
