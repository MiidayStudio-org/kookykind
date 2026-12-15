import prisma from "@/lib/prisma";
import { ok, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();

    const [
      revenueAgg,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalCustomers,
      recentOrders,
      lowStockItems,
      bestsellingProducts,
      settings,
    ] = await Promise.all([
      prisma.order.aggregate({
        where: { status: { notIn: ["CANCELLED", "REFUNDED"] } },
        _sum: { totalCents: true },
        _avg: { totalCents: true },
      }),
      prisma.order.count(),
      prisma.order.count({
        where: { status: { in: ["PENDING", "CONFIRMED", "PROCESSING", "BAKING"] } },
      }),
      prisma.order.count({ where: { status: "DELIVERED" } }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { items: true, payment: { select: { status: true } } },
      }),
      prisma.inventory.findMany({
        where: { stockQuantity: { lte: 15 } },
        include: { product: { select: { id: true, name: true, slug: true } } },
        orderBy: { stockQuantity: "asc" },
      }),
      prisma.product.findMany({
        where: { isActive: true },
        orderBy: { popularityScore: "desc" },
        take: 5,
        include: { inventory: { select: { stockQuantity: true } } },
      }),
      prisma.storeSettings.findUnique({ where: { id: "default" } }),
    ]);

    return ok({
      metrics: {
        totalRevenueCents: revenueAgg._sum.totalCents || 0,
        averageOrderValueCents: Math.round(revenueAgg._avg.totalCents || 0),
        totalOrders,
        pendingOrders,
        completedOrders,
        totalCustomers,
      },
      recentOrders,
      lowStockItems,
      bestsellingProducts,
      settings,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
