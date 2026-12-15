import prisma from "@/lib/prisma";
import HomeClient from "@/components/HomeClient";

export const dynamic = "force-dynamic";

const FALLBACK_PRODUCTS = [
  {
    id: "fallback-1",
    slug: "molten-choc-cookie",
    name: "Molten Choc / Hearth Bake",
    priceCents: 24900,
    category: { name: "Molten" },
    images: [{ url: "/images/hero-molten.jpg" }],
  },
  {
    id: "fallback-2",
    slug: "matcha-marshmallow-meltdown",
    name: "Matcha Marshmallow Melt",
    priceCents: 26900,
    category: { name: "Matcha" },
    images: [{ url: "/images/matcha-melt.jpg" }],
  },
  {
    id: "fallback-3",
    slug: "salted-caramel-pretzel-crisp",
    name: "Salted Caramel Pretzel",
    priceCents: 24900,
    category: { name: "Caramel" },
    images: [{ url: "/images/caramel-pretzel.jpg" }],
  },
  {
    id: "fallback-4",
    slug: "plant-powered-tahini-choc",
    name: "Plant Tahini Dark Choc",
    priceCents: 25900,
    category: { name: "Vegan" },
    images: [{ url: "/images/vegan-tahini.jpg" }],
  },
];

export default async function KookyKindPage() {
  let products = FALLBACK_PRODUCTS;

  try {
    const dbProducts = await prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      orderBy: { popularityScore: "desc" },
      take: 4,
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { where: { isActive: true }, orderBy: { isDefault: "desc" } },
      },
    });
    if (dbProducts.length > 0) {
      products = dbProducts;
    }
  } catch {
    // Database not yet initialized; fall back gracefully without crashing SSR
  }

  return <HomeClient initialProducts={products} />;
}
