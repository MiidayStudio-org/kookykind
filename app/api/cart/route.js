import { z } from "zod";
import prisma from "@/lib/prisma";
import { ok, handleApiError, AppError } from "@/lib/api-response";
import { computeCartSummary, resolveActiveCart } from "@/lib/services/cart-service";

const addItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional().nullable(),
  quantity: z.number().int().min(1).max(50).default(1),
});

const updateItemSchema = z.object({
  itemId: z.string().optional(),
  quantity: z.number().int().min(0).max(50).optional(),
  couponCode: z.string().trim().max(40).nullable().optional(),
});

export async function GET() {
  try {
    const { cart, user } = await resolveActiveCart(false);
    const summary = await computeCartSummary(cart, user?.id);
    return ok(summary);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { productId, variantId, quantity } = addItemSchema.parse(body);

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { inventory: true, variants: true },
    });

    if (!product || !product.isActive) {
      throw new AppError("Product is no longer available", 404, "PRODUCT_NOT_FOUND");
    }

    const available = product.inventory?.stockQuantity ?? 0;
    if (available < quantity) {
      throw new AppError(
        `Only ${available} left in stock for ${product.name}`,
        400,
        "INSUFFICIENT_STOCK"
      );
    }

    let resolvedVariantId = variantId || null;
    if (resolvedVariantId) {
      const validVariant = product.variants.find((v) => v.id === resolvedVariantId && v.isActive);
      if (!validVariant) {
        throw new AppError("Selected variant is invalid", 400, "INVALID_VARIANT");
      }
    }

    const { cart, user } = await resolveActiveCart(true);

    const existing = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
        variantId: resolvedVariantId,
        isCustomBox: false,
      },
    });

    if (existing) {
      const nextQty = existing.quantity + quantity;
      if (available < nextQty) {
        throw new AppError(
          `Only ${available} left in stock for ${product.name}`,
          400,
          "INSUFFICIENT_STOCK"
        );
      }
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: nextQty },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          variantId: resolvedVariantId,
          quantity,
        },
      });
    }

    const refreshed = await resolveActiveCart(false);
    const summary = await computeCartSummary(refreshed.cart, user?.id);
    return ok(summary);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const data = updateItemSchema.parse(body);
    const { cart, user } = await resolveActiveCart(false);

    if (!cart) {
      throw new AppError("Cart not found", 404, "CART_NOT_FOUND");
    }

    if (data.couponCode !== undefined) {
      if (data.couponCode === null || data.couponCode === "") {
        await prisma.cart.update({
          where: { id: cart.id },
          data: { couponCode: null },
        });
      } else {
        const code = data.couponCode.toUpperCase();
        const coupon = await prisma.coupon.findUnique({ where: { code } });
        if (!coupon || !coupon.isActive || (coupon.expiresAt && coupon.expiresAt < new Date())) {
          throw new AppError("Coupon code is invalid or expired", 400, "INVALID_COUPON");
        }
        await prisma.cart.update({
          where: { id: cart.id },
          data: { couponCode: code },
        });
      }
    }

    if (data.itemId && data.quantity !== undefined) {
      const item = await prisma.cartItem.findFirst({
        where: { id: data.itemId, cartId: cart.id },
        include: { product: { include: { inventory: true } } },
      });
      if (!item) {
        throw new AppError("Cart item not found", 404, "ITEM_NOT_FOUND");
      }

      if (data.quantity === 0) {
        await prisma.cartItem.delete({ where: { id: item.id } });
      } else {
        if (!item.isCustomBox && item.product) {
          const available = item.product.inventory?.stockQuantity ?? 0;
          if (available < data.quantity) {
            throw new AppError(`Only ${available} left in stock`, 400, "INSUFFICIENT_STOCK");
          }
        }
        await prisma.cartItem.update({
          where: { id: item.id },
          data: { quantity: data.quantity },
        });
      }
    }

    const refreshed = await resolveActiveCart(false);
    const summary = await computeCartSummary(refreshed.cart, user?.id);
    return ok(summary);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get("itemId");
    const { cart, user } = await resolveActiveCart(false);

    if (!cart) {
      return ok(await computeCartSummary(null));
    }

    if (itemId) {
      await prisma.cartItem.deleteMany({
        where: { id: itemId, cartId: cart.id },
      });
    } else {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
      await prisma.cart.update({ where: { id: cart.id }, data: { couponCode: null } });
    }

    const refreshed = await resolveActiveCart(false);
    const summary = await computeCartSummary(refreshed.cart, user?.id);
    return ok(summary);
  } catch (err) {
    return handleApiError(err);
  }
}
