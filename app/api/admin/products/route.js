import { z } from "zod";
import prisma from "@/lib/prisma";
import { ok, created, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";

const createProductSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(160).optional().default(""),
  description: z.string().trim().min(10),
  priceCents: z.number().int().min(100),
  compareAtCents: z.number().int().nullable().optional(),
  ingredients: z.string().trim().min(3),
  allergens: z.string().trim().min(2),
  weightGrams: z.number().int().min(10).default(125),
  categoryId: z.string().min(1),
  imageUrl: z.string().trim().default("/images/hero-molten.jpg"),
  initialStock: z.number().int().min(0).default(25),
  isFeatured: z.boolean().optional().default(false),
  isBestSeller: z.boolean().optional().default(false),
  isBoxEligible: z.boolean().optional().default(true),
});

export async function GET() {
  try {
    await requireAdmin();
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        inventory: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
    });
    return ok({ products });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const data = createProductSchema.parse(body);

    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        tagline: data.tagline,
        description: data.description,
        priceCents: data.priceCents,
        compareAtCents: data.compareAtCents || null,
        ingredients: data.ingredients,
        allergens: data.allergens,
        weightGrams: data.weightGrams,
        categoryId: data.categoryId,
        isFeatured: data.isFeatured,
        isBestSeller: data.isBestSeller,
        isBoxEligible: data.isBoxEligible,
        images: {
          create: {
            url: data.imageUrl,
            altText: data.name,
            isPrimary: true,
          },
        },
        variants: {
          create: {
            name: "Single Hearth Bake",
            sku: `KK-${data.slug.toUpperCase().slice(0, 8)}-${Date.now().toString().slice(-4)}`,
            priceCents: data.priceCents,
            weightGrams: data.weightGrams,
            isDefault: true,
          },
        },
        inventory: {
          create: {
            stockQuantity: data.initialStock,
            lowStockThreshold: 10,
            transactions: {
              create: {
                type: "RESTOCK",
                delta: data.initialStock,
                balanceAfter: data.initialStock,
                note: "Initial product creation",
              },
            },
          },
        },
      },
      include: { category: true, inventory: true, images: true },
    });

    return created({ product });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const { id, priceCents, isActive, isFeatured, isBestSeller } = body;

    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(priceCents !== undefined ? { priceCents: Number(priceCents) } : {}),
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
        ...(isFeatured !== undefined ? { isFeatured: Boolean(isFeatured) } : {}),
        ...(isBestSeller !== undefined ? { isBestSeller: Boolean(isBestSeller) } : {}),
      },
    });
    return ok({ product: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
