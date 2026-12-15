import prisma from "@/lib/prisma";
import { ok, handleApiError, AppError } from "@/lib/api-response";
import { getExistingGuestToken, getSessionUser } from "@/lib/auth";

export async function GET(_request, { params }) {
  try {
    const { slug } = await params;

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: { where: { isActive: true }, orderBy: { isDefault: "desc" } },
        inventory: true,
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
          take: 20,
        },
      },
    });

    if (!product || !product.isActive) {
      throw new AppError("Product not found", 404, "PRODUCT_NOT_FOUND");
    }

    const related = await prisma.product.findMany({
      where: {
        isActive: true,
        id: { not: product.id },
        categoryId: product.categoryId,
      },
      take: 4,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        inventory: { select: { stockQuantity: true } },
      },
    });

    // Track recently viewed asynchronously
    const user = await getSessionUser();
    const guestToken = !user ? await getExistingGuestToken() : null;
    if (user || guestToken) {
      await prisma.recentlyViewed
        .create({
          data: {
            userId: user?.id || null,
            guestToken: guestToken || null,
            productId: product.id,
          },
        })
        .catch(() => {});
    }

    return ok({ product, related });
  } catch (err) {
    return handleApiError(err);
  }
}
