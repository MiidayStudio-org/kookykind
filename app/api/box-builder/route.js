import { z } from "zod";
import prisma from "@/lib/prisma";
import { ok, handleApiError, AppError } from "@/lib/api-response";
import { computeCartSummary, resolveActiveCart } from "@/lib/services/cart-service";

const BOX_DISCOUNTS = {
  4: 0,
  6: 0.05,
  9: 0.1,
  12: 0.15,
};

const boxBuilderSchema = z.object({
  boxSize: z.union([z.literal(4), z.literal(6), z.literal(9), z.literal(12)]),
  selections: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(12),
      })
    )
    .min(1),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const { boxSize, selections } = boxBuilderSchema.parse(body);

    const totalSelected = selections.reduce((sum, s) => sum + s.quantity, 0);
    if (totalSelected !== boxSize) {
      throw new AppError(
        `Please select exactly ${boxSize} cookies (currently ${totalSelected})`,
        400,
        "INVALID_BOX_COUNT"
      );
    }

    const productIds = [...new Set(selections.map((s) => s.productId))];
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        isActive: true,
        isBoxEligible: true,
      },
      include: { inventory: true },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));
    let rawSumCents = 0;
    const verifiedSelections = [];

    for (const sel of selections) {
      const product = productMap.get(sel.productId);
      if (!product) {
        throw new AppError("One or more selected cookies are unavailable for boxes", 400, "INVALID_PRODUCT");
      }
      const stock = product.inventory?.stockQuantity ?? 0;
      if (stock < sel.quantity) {
        throw new AppError(
          `Only ${stock} left in stock for ${product.name}`,
          400,
          "INSUFFICIENT_STOCK"
        );
      }

      rawSumCents += product.priceCents * sel.quantity;
      verifiedSelections.push({
        productId: product.id,
        name: product.name,
        slug: product.slug,
        quantity: sel.quantity,
        unitPriceCents: product.priceCents,
      });
    }

    const discountRate = BOX_DISCOUNTS[boxSize] || 0;
    const unitPriceCents = Math.round(rawSumCents * (1 - discountRate));

    const { cart, user } = await resolveActiveCart(true);

    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        quantity: 1,
        isCustomBox: true,
        boxSize,
        boxSelections: verifiedSelections,
        unitPriceCents,
      },
    });

    const refreshed = await resolveActiveCart(false);
    const summary = await computeCartSummary(refreshed.cart, user?.id);
    return ok(summary);
  } catch (err) {
    return handleApiError(err);
  }
}
