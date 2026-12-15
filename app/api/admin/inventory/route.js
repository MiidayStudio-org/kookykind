import { z } from "zod";
import prisma from "@/lib/prisma";
import { ok, created, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";

const batchSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(1000),
  expiresInDays: z.number().int().min(1).max(30).default(5),
  notes: z.string().trim().max(200).optional().default("Fresh hearth batch"),
});

export async function GET() {
  try {
    await requireAdmin();
    const [inventory, batches] = await Promise.all([
      prisma.inventory.findMany({
        include: {
          product: { select: { id: true, name: true, slug: true } },
          transactions: { orderBy: { createdAt: "desc" }, take: 5 },
        },
        orderBy: { stockQuantity: "asc" },
      }),
      prisma.productionBatch.findMany({
        orderBy: { bakedAt: "desc" },
        take: 20,
        include: { product: { select: { name: true } } },
      }),
    ]);

    return ok({ inventory, batches });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const data = batchSchema.parse(body);

    const batchNumber = `BATCH-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;

    const result = await prisma.$transaction(async (tx) => {
      const batch = await tx.productionBatch.create({
        data: {
          productId: data.productId,
          batchNumber,
          expiresAt: new Date(Date.now() + data.expiresInDays * 24 * 60 * 60 * 1000),
          initialQuantity: data.quantity,
          remainingQuantity: data.quantity,
          notes: data.notes,
        },
      });

      const inv = await tx.inventory.upsert({
        where: { productId: data.productId },
        update: { stockQuantity: { increment: data.quantity } },
        create: { productId: data.productId, stockQuantity: data.quantity },
      });

      await tx.inventoryTransaction.create({
        data: {
          inventoryId: inv.id,
          type: "BATCH_PRODUCTION",
          delta: data.quantity,
          balanceAfter: inv.stockQuantity,
          referenceId: batchNumber,
          note: data.notes,
        },
      });

      return { batch, inventory: inv };
    });

    return created(result);
  } catch (err) {
    return handleApiError(err);
  }
}
