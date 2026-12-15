import prisma from "@/lib/prisma";
import { ok, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
    const settings = await prisma.storeSettings.findUnique({ where: { id: "default" } });
    return ok({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const updated = await prisma.storeSettings.upsert({
      where: { id: "default" },
      update: {
        ...(body.deliveryFeeCents !== undefined ? { deliveryFeeCents: Number(body.deliveryFeeCents) } : {}),
        ...(body.freeDeliveryThresholdCents !== undefined
          ? { freeDeliveryThresholdCents: Number(body.freeDeliveryThresholdCents) }
          : {}),
        ...(body.taxRatePercent !== undefined ? { taxRatePercent: Number(body.taxRatePercent) } : {}),
      },
      create: { id: "default" },
    });
    return ok({ settings: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
