import prisma from "@/lib/prisma";
import { ok, handleApiError, AppError } from "@/lib/api-response";
import { verifyRazorpayWebhookSignature } from "@/lib/services/razorpay";

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      throw new AppError("Invalid webhook signature", 401, "INVALID_WEBHOOK_SIGNATURE");
    }

    const event = JSON.parse(rawBody);
    const eventId = event?.id || `${event?.event}_${event?.payload?.payment?.entity?.id}`;
    const eventType = event?.event;
    const rzpOrderId = event?.payload?.payment?.entity?.order_id;
    const rzpPaymentId = event?.payload?.payment?.entity?.id;

    if (!rzpOrderId) {
      return ok({ ignored: true });
    }

    // Idempotency check
    const existingEvent = await prisma.paymentEvent.findUnique({ where: { eventId } });
    if (existingEvent) {
      return ok({ deduplicated: true });
    }

    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId: rzpOrderId },
    });

    if (!payment) {
      return ok({ ignored: true });
    }

    await prisma.$transaction(async (tx) => {
      await tx.paymentEvent.create({
        data: {
          paymentId: payment.id,
          eventId,
          eventType: eventType || "unknown",
          payload: event,
        },
      });

      if (eventType === "payment.captured" && payment.status !== "CAPTURED") {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: "CAPTURED",
            razorpayPaymentId: rzpPaymentId,
            paidAt: new Date(),
          },
        });
        await tx.order.update({
          where: { id: payment.orderId },
          data: { status: "CONFIRMED" },
        });
      } else if (eventType === "payment.failed" && payment.status === "PENDING") {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: "FAILED",
            failureReason: event?.payload?.payment?.entity?.error_description || "Payment failed",
          },
        });
      } else if (eventType === "refund.processed") {
        await tx.payment.update({
          where: { id: payment.id },
          data: { status: "REFUNDED", refundedAt: new Date() },
        });
        await tx.order.update({
          where: { id: payment.orderId },
          data: { status: "REFUNDED" },
        });
      }
    });

    return ok({ processed: true });
  } catch (err) {
    return handleApiError(err);
  }
}
