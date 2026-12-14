import prisma from "@/lib/prisma";
import { getExistingGuestToken } from "@/lib/auth";

/**
 * Merges any active guest cart into the authenticated user's cart on login/register.
 */
export async function mergeGuestCartIntoUser(userId) {
  const guestToken = await getExistingGuestToken();
  if (!guestToken) return;

  const guestCart = await prisma.cart.findUnique({
    where: { guestToken },
    include: { items: true },
  });

  if (!guestCart || guestCart.items.length === 0) return;

  let userCart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: true },
  });

  if (!userCart) {
    await prisma.cart.update({
      where: { id: guestCart.id },
      data: { userId, guestToken: null },
    });
    return;
  }

  await prisma.$transaction(async (tx) => {
    for (const gItem of guestCart.items) {
      if (gItem.isCustomBox) {
        await tx.cartItem.create({
          data: {
            cartId: userCart.id,
            quantity: gItem.quantity,
            isCustomBox: true,
            boxSize: gItem.boxSize,
            boxSelections: gItem.boxSelections,
            unitPriceCents: gItem.unitPriceCents,
          },
        });
      } else if (gItem.productId) {
        const existing = userCart.items.find(
          (u) =>
            !u.isCustomBox &&
            u.productId === gItem.productId &&
            (u.variantId || null) === (gItem.variantId || null)
        );

        if (existing) {
          await tx.cartItem.update({
            where: { id: existing.id },
            data: { quantity: existing.quantity + gItem.quantity },
          });
        } else {
          await tx.cartItem.create({
            data: {
              cartId: userCart.id,
              productId: gItem.productId,
              variantId: gItem.variantId,
              quantity: gItem.quantity,
            },
          });
        }
      }
    }

    await tx.cart.delete({ where: { id: guestCart.id } });
  });
}
