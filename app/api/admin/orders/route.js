import { z } from "zod";
import prisma from "@/lib/prisma";
import { ok, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";

const updateOrderSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "BAKING",
    "PACKED",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
    "REFUNDED",
  ]),
  trackingNumber: z.string().trim().optional().nullable(),
});

export async function GET(request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    const where = {};
    if (status && status !== "ALL") where.status = status;
    if (q) {
      where.OR = [
        { orderNumber: { contains: q, mode: "insensitive" } },
        { shippingName: { contains: q, mode: "insensitive" } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        items: true,
        payment: true,
        user: { select: { name: true, email: true } },
      },
    });

    return ok({ orders });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const { orderId, status, trackingNumber } = updateOrderSchema.parse(body);

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        status,
        ...(trackingNumber !== undefined ? { trackingNumber } : {}),
      },
    });

    return ok({ order: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
