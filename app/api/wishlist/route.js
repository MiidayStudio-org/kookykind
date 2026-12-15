import { z } from "zod";
import prisma from "@/lib/prisma";
import { ok, handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";

const wishlistSchema = z.object({
  productId: z.string().min(1),
});

export async function GET() {
  try {
    const user = await requireAuth();
    const wishlist = await prisma.wishlist.findUnique({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: { orderBy: { sortOrder: "asc" } },
                category: { select: { name: true } },
              },
            },
          },
        },
      },
    });
    return ok({ items: wishlist?.items || [] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { productId } = wishlistSchema.parse(body);

    const wishlist = await prisma.wishlist.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
    });

    await prisma.wishlistItem.upsert({
      where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
      update: {},
      create: { wishlistId: wishlist.id, productId },
    });

    return ok({ saved: true });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    const wishlist = await prisma.wishlist.findUnique({ where: { userId: user.id } });
    if (wishlist && productId) {
      await prisma.wishlistItem.deleteMany({
        where: { wishlistId: wishlist.id, productId },
      });
    }
    return ok({ removed: true });
  } catch (err) {
    return handleApiError(err);
  }
}
