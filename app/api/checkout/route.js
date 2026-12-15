import { z } from "zod";
import { ok, created, handleApiError, AppError } from "@/lib/api-response";
import { resolveActiveCart } from "@/lib/services/cart-service";
import { createOrderFromCart, validateDeliveryPostalCode } from "@/lib/services/order-service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const checkoutSchema = z.object({
  guestEmail: z.string().trim().email().optional().or(z.literal("")),
  shippingName: z.string().trim().min(2).max(80),
  shippingPhone: z.string().trim().min(7).max(20),
  shippingLine1: z.string().trim().min(4).max(160),
  shippingLine2: z.string().trim().max(160).optional().or(z.literal("")),
  shippingCity: z.string().trim().min(2).max(80),
  shippingState: z.string().trim().min(2).max(80),
  shippingPostalCode: z.string().trim().min(4).max(10),
  shippingCountry: z.string().trim().default("IN"),
  couponCode: z.string().trim().max(40).optional().nullable(),
  redeemPoints: z.number().int().min(0).max(100000).optional().default(0),
  isGift: z.boolean().optional().default(false),
  giftWrap: z.boolean().optional().default(false),
  giftMessage: z.string().trim().max(300).optional().or(z.literal("")),
  recipientName: z.string().trim().max(80).optional().or(z.literal("")),
  recipientAddress: z.string().trim().max(240).optional().or(z.literal("")),
  scheduledDeliveryDate: z.string().optional().nullable(),
});

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const postalCode = searchParams.get("postalCode") || "";
    return ok(validateDeliveryPostalCode(postalCode));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit(`checkout:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      throw new AppError("Too many checkout attempts. Please wait a moment.", 429, "RATE_LIMITED");
    }

    const body = await request.json();
    const input = checkoutSchema.parse(body);

    const { cart, user } = await resolveActiveCart(false);
    if (!user && !input.guestEmail) {
      throw new AppError("Email address is required for guest checkout", 400, "EMAIL_REQUIRED");
    }

    const result = await createOrderFromCart({ cart, user, input });
    return created(result);
  } catch (err) {
    return handleApiError(err);
  }
}
