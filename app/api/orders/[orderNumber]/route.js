import prisma from "@/lib/prisma";
import { ok, handleApiError, AppError } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth";

export async function GET(request, { params }) {
  try {
    const { orderNumber } = await params;
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email")?.trim().toLowerCase();

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
        payment: {
          select: {
            status: true,
            provider: true,
            razorpayOrderId: true,
            razorpayPaymentId: true,
            paidAt: true,
          },
        },
      },
    });

    if (!order) {
      throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
    }

    const user = await getSessionUser();
    const isOwner = user && order.userId === user.id;
    const isAdmin = user && (user.role === "ADMIN" || user.role === "BAKER");
    const matchesGuestEmail = email && order.guestEmail?.toLowerCase() === email;

    if (!isOwner && !isAdmin && !matchesGuestEmail) {
      // Return safe tracking summary if queried by orderNumber only
      return ok({
        order: {
          orderNumber: order.orderNumber,
          status: order.status,
          createdAt: order.createdAt,
          scheduledDeliveryDate: order.scheduledDeliveryDate,
          trackingNumber: order.trackingNumber,
          isGift: order.isGift,
          itemCount: order.items.reduce((s, i) => s + i.quantity, 0),
        },
      });
    }

    return ok({ order });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request, { params }) {
  try {
    const { orderNumber } = await params;
    const body = await request.json();

    if (body.action !== "cancel") {
      throw new AppError("Unsupported action", 400, "BAD_ACTION");
    }

    const user = await getSessionUser();
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    });

    if (!order) {
      throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
    }

    const isOwner = user && order.userId === user.id;
    const isAdmin = user && (user.role === "ADMIN" || user.role === "BAKER");
    if (!isOwner && !isAdmin) {
      throw new AppError("Not authorized to cancel this order", 403, "FORBIDDEN");
    }

    if (!["PENDING", "CONFIRMED", "PROCESSING"].includes(order.status)) {
      throw new AppError(
        `Order cannot be cancelled once it is ${order.status}`,
        400,
        "CANNOT_CANCEL"
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        if (item.isCustomBox && Array.isArray(item.boxSelections)) {
          for (const sel of item.boxSelections) {
            const restoreQty = sel.quantity * item.quantity;
            const inv = await tx.inventory.findUnique({ where: { productId: sel.productId } });
            if (inv) {
              const updatedInv = await tx.inventory.update({
                where: { id: inv.id },
                data: { stockQuantity: { increment: restoreQty } },
              });
              await tx.inventoryTransaction.create({
                data: {
                  inventoryId: inv.id,
                  type: "ORDER_RESTORE",
                  delta: restoreQty,
                  balanceAfter: updatedInv.stockQuantity,
                  referenceId: order.orderNumber,
                  note: `Restored from cancelled order ${order.orderNumber}`,
                },
              });
            }
          }
        } else if (item.productId) {
          const inv = await tx.inventory.findUnique({ where: { productId: item.productId } });
          if (inv) {
            const updatedInv = await tx.inventory.update({
              where: { id: inv.id },
              data: { stockQuantity: { increment: item.quantity } },
            });
            await tx.inventoryTransaction.create({
              data: {
                inventoryId: inv.id,
                type: "ORDER_RESTORE",
                delta: item.quantity,
                balanceAfter: updatedInv.stockQuantity,
                referenceId: order.orderNumber,
                note: `Restored from cancelled order ${order.orderNumber}`,
              },
            });
          }
        }
      }

      return tx.order.update({
        where: { id: order.id },
        data: { status: "CANCELLED" },
      });
    });

    return ok({ order: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
