import prisma from "@/lib/prisma";
import { ok, handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    const user = await requireAuth();
    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
        payment: { select: { status: true, razorpayPaymentId: true, paidAt: true } },
      },
    });
    return ok({ orders });
  } catch (err) {
    return handleApiError(err);
  }
}
