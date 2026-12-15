import prisma from "@/lib/prisma";
import { getExistingGuestToken, getOrCreateGuestToken, getSessionUser } from "@/lib/auth";

export async function getStoreSettings() {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "default" } });
  return (
    settings || {
      currency: "INR",
      taxRatePercent: 5.0,
      deliveryFeeCents: 6000,
      freeDeliveryThresholdCents: 99900,
      giftWrapFeeCents: 4900,
      pointsPerHundredUnits: 10,
    }
  );
}

export async function resolveActiveCart(createIfMissing = false) {
  const user = await getSessionUser();

  if (user) {
    let cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      include: {
        items: {
          orderBy: { createdAt: "asc" },
          include: {
            product: {
              include: {
                images: { orderBy: { sortOrder: "asc" } },
                inventory: true,
              },
            },
            variant: true,
          },
        },
      },
    });

    if (!cart && createIfMissing) {
      cart = await prisma.cart.create({
        data: { userId: user.id },
        include: { items: [] },
      });
    }
    return { cart, user };
  }

  const guestToken = createIfMissing
    ? await getOrCreateGuestToken()
    : await getExistingGuestToken();

  if (!guestToken) {
    return { cart: null, user: null };
  }

  let cart = await prisma.cart.findUnique({
    where: { guestToken },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: "asc" } },
              inventory: true,
            },
          },
          variant: true,
        },
      },
    },
  });

  if (!cart && createIfMissing) {
    cart = await prisma.cart.create({
      data: { guestToken },
      include: { items: [] },
    });
  }

  return { cart, user: null };
}

export async function computeCartSummary(cart, userId = null, giftWrap = false) {
  const settings = await getStoreSettings();
  if (!cart || !cart.items || cart.items.length === 0) {
    return {
      items: [],
      itemCount: 0,
      subtotalCents: 0,
      discountCents: 0,
      deliveryFeeCents: 0,
      freeDeliveryThresholdCents: settings.freeDeliveryThresholdCents,
      amountToFreeDeliveryCents: settings.freeDeliveryThresholdCents,
      taxCents: 0,
      giftWrapFeeCents: 0,
      totalCents: 0,
      coupon: null,
      currency: settings.currency,
    };
  }

  let subtotalCents = 0;
  let itemCount = 0;
  const formattedItems = [];

  for (const item of cart.items) {
    if (item.isCustomBox) {
      const unitCents = item.unitPriceCents || 0;
      const lineTotal = unitCents * item.quantity;
      subtotalCents += lineTotal;
      itemCount += item.quantity;
      formattedItems.push({
        id: item.id,
        isCustomBox: true,
        boxSize: item.boxSize,
        boxSelections: item.boxSelections,
        name: `Custom ${item.boxSize}-Cookie Box`,
        variantName: `${item.boxSize} Handpicked Cookies`,
        imageUrl: "/images/bakehouse-batch.jpg",
        quantity: item.quantity,
        unitPriceCents: unitCents,
        lineTotalCents: lineTotal,
        inStock: true,
        availableStock: 99,
      });
      continue;
    }

    if (!item.product) continue;
    const unitPriceCents = item.variant?.priceCents ?? item.product.priceCents;
    const availableStock = item.product.inventory?.stockQuantity ?? 0;
    const lineTotal = unitPriceCents * item.quantity;
    subtotalCents += lineTotal;
    itemCount += item.quantity;

    formattedItems.push({
      id: item.id,
      isCustomBox: false,
      productId: item.productId,
      productSlug: item.product.slug,
      variantId: item.variantId,
      name: item.product.name,
      variantName: item.variant?.name || "Single Hearth Bake",
      imageUrl: item.product.images?.[0]?.url || "/images/hero-molten.jpg",
      quantity: item.quantity,
      unitPriceCents,
      lineTotalCents: lineTotal,
      inStock: availableStock >= item.quantity,
      availableStock,
    });
  }

  let discountCents = 0;
  let appliedCoupon = null;

  if (cart.couponCode) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: cart.couponCode.toUpperCase() },
    });

    if (
      coupon &&
      coupon.isActive &&
      (!coupon.expiresAt || coupon.expiresAt > new Date()) &&
      (!coupon.usageLimit || coupon.usageCount < coupon.usageLimit) &&
      subtotalCents >= coupon.minOrderCents
    ) {
      let customerUsageOk = true;
      if (userId && coupon.perCustomerLimit) {
        const usedByCustomer = await prisma.couponUsage.count({
          where: { couponId: coupon.id, userId },
        });
        if (usedByCustomer >= coupon.perCustomerLimit) {
          customerUsageOk = false;
        }
      }

      if (customerUsageOk) {
        if (coupon.discountType === "PERCENTAGE") {
          discountCents = Math.round((subtotalCents * coupon.discountValue) / 100);
        } else {
          discountCents = coupon.discountValue;
        }
        if (coupon.maxDiscountCents) {
          discountCents = Math.min(discountCents, coupon.maxDiscountCents);
        }
        discountCents = Math.min(discountCents, subtotalCents);
        appliedCoupon = {
          id: coupon.id,
          code: coupon.code,
          description: coupon.description,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
        };
      }
    }
  }

  const discountedSubtotal = Math.max(0, subtotalCents - discountCents);
  const deliveryFeeCents =
    discountedSubtotal >= settings.freeDeliveryThresholdCents
      ? 0
      : settings.deliveryFeeCents;
  const giftWrapFeeCents = giftWrap ? settings.giftWrapFeeCents : 0;
  const taxCents = Math.round(
    ((discountedSubtotal + giftWrapFeeCents) * settings.taxRatePercent) / 100
  );
  const totalCents =
    discountedSubtotal + deliveryFeeCents + giftWrapFeeCents + taxCents;

  return {
    items: formattedItems,
    itemCount,
    subtotalCents,
    discountCents,
    deliveryFeeCents,
    freeDeliveryThresholdCents: settings.freeDeliveryThresholdCents,
    amountToFreeDeliveryCents: Math.max(
      0,
      settings.freeDeliveryThresholdCents - discountedSubtotal
    ),
    taxCents,
    giftWrapFeeCents,
    totalCents,
    coupon: appliedCoupon,
    currency: settings.currency,
  };
}
