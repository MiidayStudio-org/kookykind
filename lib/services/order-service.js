import crypto from "crypto";
import prisma from "@/lib/prisma";
import { AppError } from "@/lib/api-response";
import { getStoreSettings } from "@/lib/services/cart-service";
import { createRazorpayOrder } from "@/lib/services/razorpay";

export function validateDeliveryPostalCode(postalCode) {
  const cleaned = String(postalCode || "").trim();
  if (!/^[A-Za-z0-9\s-]{4,10}$/.test(cleaned)) {
    return { serviceable: false, message: "Enter a valid 4-10 character PIN / ZIP code." };
  }
  // Demo rule: codes starting with 000 are unserviceable
  if (cleaned.startsWith("000")) {
    return { serviceable: false, message: "Sorry, hearth delivery is not yet available in this area." };
  }
  return {
    serviceable: true,
    estimatedWindow: "Same-day / Next-day warm hearth dispatch",
  };
}

export async function createOrderFromCart({ cart, user, input }) {
  if (!cart || !cart.items || cart.items.length === 0) {
    throw new AppError("Your cart is empty", 400, "EMPTY_CART");
  }

  const pinCheck = validateDeliveryPostalCode(input.shippingPostalCode);
  if (!pinCheck.serviceable) {
    throw new AppError(pinCheck.message, 400, "UNSERVICEABLE_PINCODE");
  }

  const settings = await getStoreSettings();
  const orderNumber = `KK-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${crypto
    .randomBytes(2)
    .toString("hex")
    .toUpperCase()}`;

  const createdOrder = await prisma.$transaction(async (tx) => {
    let subtotalCents = 0;
    const orderItemsData = [];

    for (const item of cart.items) {
      if (item.isCustomBox) {
        const selections = Array.isArray(item.boxSelections) ? item.boxSelections : [];
        for (const sel of selections) {
          const neededQty = sel.quantity * item.quantity;
          const updatedInv = await tx.inventory.updateMany({
            where: {
              productId: sel.productId,
              stockQuantity: { gte: neededQty },
            },
            data: {
              stockQuantity: { decrement: neededQty },
            },
          });

          if (updatedInv.count === 0) {
            throw new AppError(
              `Insufficient stock for "${sel.name}" in your custom box`,
              409,
              "OUT_OF_STOCK"
            );
          }

          const inv = await tx.inventory.findUnique({ where: { productId: sel.productId } });
          if (inv) {
            await tx.inventoryTransaction.create({
              data: {
                inventoryId: inv.id,
                type: "ORDER_DEDUCTION",
                delta: -neededQty,
                balanceAfter: inv.stockQuantity,
                referenceId: orderNumber,
                note: `Custom ${item.boxSize}-Pack order ${orderNumber}`,
              },
            });
          }
        }

        const unitPriceCents = item.unitPriceCents || 0;
        const totalCents = unitPriceCents * item.quantity;
        subtotalCents += totalCents;

        orderItemsData.push({
          productId: null,
          variantId: null,
          productName: `Custom ${item.boxSize}-Cookie Box`,
          variantName: `${item.boxSize} Handpicked Cookies`,
          quantity: item.quantity,
          unitPriceCents,
          totalCents,
          isCustomBox: true,
          boxSize: item.boxSize,
          boxSelections: item.boxSelections,
        });
        continue;
      }

      const product = await tx.product.findUnique({
        where: { id: item.productId },
        include: { variants: true },
      });

      if (!product || !product.isActive) {
        throw new AppError("A product in your cart is no longer available", 400, "PRODUCT_UNAVAILABLE");
      }

      const variant = item.variantId
        ? product.variants.find((v) => v.id === item.variantId && v.isActive)
        : null;

      const updatedInv = await tx.inventory.updateMany({
        where: {
          productId: product.id,
          stockQuantity: { gte: item.quantity },
        },
        data: {
          stockQuantity: { decrement: item.quantity },
        },
      });

      if (updatedInv.count === 0) {
        throw new AppError(`Insufficient stock for ${product.name}`, 409, "OUT_OF_STOCK");
      }

      const inv = await tx.inventory.findUnique({ where: { productId: product.id } });
      if (inv) {
        await tx.inventoryTransaction.create({
          data: {
            inventoryId: inv.id,
            type: "ORDER_DEDUCTION",
            delta: -item.quantity,
            balanceAfter: inv.stockQuantity,
            referenceId: orderNumber,
            note: `Order ${orderNumber}`,
          },
        });
      }

      const unitPriceCents = variant?.priceCents ?? product.priceCents;
      const totalCents = unitPriceCents * item.quantity;
      subtotalCents += totalCents;

      orderItemsData.push({
        productId: product.id,
        variantId: variant?.id || null,
        productName: product.name,
        variantName: variant?.name || "Single Hearth Bake",
        quantity: item.quantity,
        unitPriceCents,
        totalCents,
        isCustomBox: false,
      });
    }

    // Validate coupon on server
    let couponId = null;
    let couponCode = null;
    let discountCents = 0;

    const requestedCode = (input.couponCode || cart.couponCode || "").trim().toUpperCase();
    if (requestedCode) {
      const coupon = await tx.coupon.findUnique({ where: { code: requestedCode } });
      if (
        coupon &&
        coupon.isActive &&
        (!coupon.expiresAt || coupon.expiresAt > new Date()) &&
        (!coupon.usageLimit || coupon.usageCount < coupon.usageLimit) &&
        subtotalCents >= coupon.minOrderCents
      ) {
        let canUse = true;
        if (user && coupon.perCustomerLimit) {
          const usedCount = await tx.couponUsage.count({
            where: { couponId: coupon.id, userId: user.id },
          });
          if (usedCount >= coupon.perCustomerLimit) canUse = false;
        }

        if (canUse) {
          discountCents =
            coupon.discountType === "PERCENTAGE"
              ? Math.round((subtotalCents * coupon.discountValue) / 100)
              : coupon.discountValue;
          if (coupon.maxDiscountCents) {
            discountCents = Math.min(discountCents, coupon.maxDiscountCents);
          }
          discountCents = Math.min(discountCents, subtotalCents);
          couponId = coupon.id;
          couponCode = coupon.code;
        }
      }
    }

    // Validate loyalty redemption (1 point = ₹1 = 100 cents)
    let loyaltyDiscountCents = 0;
    let pointsToRedeem = 0;
    if (user && input.redeemPoints > 0) {
      const loyalty = await tx.loyaltyAccount.findUnique({ where: { userId: user.id } });
      if (loyalty && loyalty.pointsBalance > 0) {
        pointsToRedeem = Math.min(input.redeemPoints, loyalty.pointsBalance);
        const maxRedeemCents = Math.max(0, subtotalCents - discountCents);
        loyaltyDiscountCents = Math.min(pointsToRedeem * 100, maxRedeemCents);
        pointsToRedeem = Math.floor(loyaltyDiscountCents / 100);
        loyaltyDiscountCents = pointsToRedeem * 100;

        if (pointsToRedeem > 0) {
          await tx.loyaltyAccount.update({
            where: { id: loyalty.id },
            data: {
              pointsBalance: { decrement: pointsToRedeem },
              transactions: {
                create: {
                  type: "REDEEMED",
                  points: -pointsToRedeem,
                  note: `Redeemed on order ${orderNumber}`,
                },
              },
            },
          });
        }
      }
    }

    const discountedSubtotal = Math.max(0, subtotalCents - discountCents - loyaltyDiscountCents);
    const deliveryFeeCents =
      discountedSubtotal >= settings.freeDeliveryThresholdCents ? 0 : settings.deliveryFeeCents;
    const giftWrapFeeCents = input.isGift && input.giftWrap ? settings.giftWrapFeeCents : 0;
    const taxCents = Math.round(
      ((discountedSubtotal + giftWrapFeeCents) * settings.taxRatePercent) / 100
    );
    const totalCents = Math.max(
      100,
      discountedSubtotal + deliveryFeeCents + giftWrapFeeCents + taxCents
    );

    const order = await tx.order.create({
      data: {
        orderNumber,
        userId: user?.id || null,
        guestEmail: user ? null : input.guestEmail,
        guestPhone: user ? null : input.shippingPhone,
        status: "PENDING",
        subtotalCents,
        discountCents,
        loyaltyDiscountCents,
        taxCents,
        deliveryFeeCents,
        totalCents,
        currency: settings.currency,
        couponId,
        couponCode,
        shippingName: input.shippingName,
        shippingPhone: input.shippingPhone,
        shippingLine1: input.shippingLine1,
        shippingLine2: input.shippingLine2 || null,
        shippingCity: input.shippingCity,
        shippingState: input.shippingState,
        shippingPostalCode: input.shippingPostalCode,
        shippingCountry: input.shippingCountry || "IN",
        isGift: Boolean(input.isGift),
        giftWrap: Boolean(input.isGift && input.giftWrap),
        giftMessage: input.isGift ? input.giftMessage || null : null,
        recipientName: input.isGift ? input.recipientName || null : null,
        recipientAddress: input.isGift ? input.recipientAddress || null : null,
        scheduledDeliveryDate: input.scheduledDeliveryDate
          ? new Date(input.scheduledDeliveryDate)
          : null,
        items: {
          create: orderItemsData,
        },
      },
      include: { items: true },
    });

    if (couponId) {
      await tx.coupon.update({
        where: { id: couponId },
        data: { usageCount: { increment: 1 } },
      });
      await tx.couponUsage.create({
        data: {
          couponId,
          userId: user?.id || null,
          orderId: order.id,
        },
      });
    }

    return order;
  });

  const razorpayOrder = await createRazorpayOrder({
    amountCents: createdOrder.totalCents,
    currency: createdOrder.currency,
    receipt: createdOrder.orderNumber,
  });

  await prisma.payment.create({
    data: {
      orderId: createdOrder.id,
      provider: "RAZORPAY",
      razorpayOrderId: razorpayOrder.id,
      amountCents: createdOrder.totalCents,
      currency: createdOrder.currency,
      status: "PENDING",
    },
  });

  return {
    order: createdOrder,
    razorpay: {
      orderId: razorpayOrder.id,
      amount: createdOrder.totalCents,
      currency: createdOrder.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_placeholder",
      isTestMode: razorpayOrder.isTestMode,
    },
  };
}
