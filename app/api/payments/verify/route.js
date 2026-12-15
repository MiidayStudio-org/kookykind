import { z } from "zod";
import prisma from "@/lib/prisma";
import { ok, handleApiError, AppError } from "@/lib/api-response";
import { verifyRazorpayPaymentSignature } from "@/lib/services/razorpay";
import { resolveActiveCart, getStoreSettings } from "@/lib/services/cart-service";
import { sendTransactionalEmail, renderOrderConfirmationHtml } from "@/lib/services/email";

const verifySchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const data = verifySchema.parse(body);

    const payment = await prisma.payment.findUnique({
      where: { orderId: data.orderId },
      include: {
        order: {
          include: { items: true, user: { select: { id: true, email: true } } },
        },
      },
    });

    if (!payment || payment.razorpayOrderId !== data.razorpayOrderId) {
      throw new AppError("Payment record not found", 404, "PAYMENT_NOT_FOUND");
    }

    // Idempotent return if already captured
    if (payment.status === "CAPTURED") {
      return ok({ verified: true, order: payment.order });
    }

    const valid = verifyRazorpayPaymentSignature({
      razorpayOrderId: data.razorpayOrderId,
      razorpayPaymentId: data.razorpayPaymentId,
      razorpaySignature: data.razorpaySignature,
    });

    if (!valid) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED", failureReason: "Invalid Razorpay signature" },
      });
      throw new AppError("Payment signature verification failed", 400, "INVALID_SIGNATURE");
    }

    const settings = await getStoreSettings();

    const updatedOrder = await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "CAPTURED",
          razorpayPaymentId: data.razorpayPaymentId,
          razorpaySignature: data.razorpaySignature,
          paidAt: new Date(),
        },
      });

      const order = await tx.order.update({
        where: { id: payment.orderId },
        data: { status: "CONFIRMED" },
        include: { items: true },
      });

      if (order.userId) {
        const earnedPoints = Math.floor(
          (order.totalCents / 10000) * (settings.pointsPerHundredUnits || 10)
        );
        if (earnedPoints > 0) {
          const loyalty = await tx.loyaltyAccount.upsert({
            where: { userId: order.userId },
            update: {
              pointsBalance: { increment: earnedPoints },
              lifetimePoints: { increment: earnedPoints },
            },
            create: {
              userId: order.userId,
              pointsBalance: earnedPoints,
              lifetimePoints: earnedPoints,
            },
          });
          await tx.loyaltyTransaction.create({
            data: {
              loyaltyAccountId: loyalty.id,
              type: "EARNED",
              points: earnedPoints,
              orderId: order.id,
              note: `Points earned from order ${order.orderNumber}`,
            },
          });
        }
      }

      return order;
    });

    // Clear active cart after payment capture
    const { cart } = await resolveActiveCart(false);
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
      await prisma.cart.update({ where: { id: cart.id }, data: { couponCode: null } });
    }

    const recipientEmail = payment.order.user?.email || payment.order.guestEmail;
    if (recipientEmail) {
      await sendTransactionalEmail({
        to: recipientEmail,
        subject: `Order Confirmed — ${updatedOrder.orderNumber}`,
        html: renderOrderConfirmationHtml(updatedOrder),
      });
    }

    return ok({ verified: true, order: updatedOrder });
  } catch (err) {
    return handleApiError(err);
  }
}
