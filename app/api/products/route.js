import prisma from "@/lib/prisma";
import { ok, handleApiError } from "@/lib/api-response";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();
    const category = searchParams.get("category")?.trim();
    const sort = searchParams.get("sort") || "popular";
    const filter = searchParams.get("filter");
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(48, Math.max(1, Number(searchParams.get("limit") || 12)));

    const where = { isActive: true };

    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { tagline: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }

    if (category && category !== "all") {
      where.category = { slug: category };
    }

    if (filter === "featured") where.isFeatured = true;
    if (filter === "bestseller") where.isBestSeller = true;
    if (filter === "new") where.isNewArrival = true;
    if (filter === "seasonal") where.isSeasonal = true;
    if (filter === "limited") where.isLimitedOffer = true;
    if (filter === "box") where.isBoxEligible = true;

    if (minPrice > 0 || maxPrice > 0) {
      where.priceCents = {};
      if (minPrice > 0) where.priceCents.gte = minPrice * 100;
      if (maxPrice > 0) where.priceCents.lte = maxPrice * 100;
    }

    let orderBy = [{ popularityScore: "desc" }];
    if (sort === "price_asc") orderBy = [{ priceCents: "asc" }];
    if (sort === "price_desc") orderBy = [{ priceCents: "desc" }];
    if (sort === "newest") orderBy = [{ createdAt: "desc" }];

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { sortOrder: "asc" } },
          variants: { where: { isActive: true }, orderBy: { isDefault: "desc" } },
          inventory: { select: { stockQuantity: true, lowStockThreshold: true } },
        },
      }),
    ]);

    return ok(
      { products },
      200,
      {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
