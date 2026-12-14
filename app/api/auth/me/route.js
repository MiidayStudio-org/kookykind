import prisma from "@/lib/prisma";
import { ok, handleApiError } from "@/lib/api-response";
import { getSessionUser, requireAuth } from "@/lib/auth";
import { updateProfileSchema } from "@/lib/validators/auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return ok({ user: null });
    }

    const [loyalty, addresses] = await Promise.all([
      prisma.loyaltyAccount.findUnique({
        where: { userId: user.id },
        select: { pointsBalance: true, lifetimePoints: true },
      }),
      prisma.address.findMany({
        where: { userId: user.id },
        orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      }),
    ]);

    return ok({
      user,
      loyalty: loyalty || { pointsBalance: 0, lifetimePoints: 0 },
      addresses,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const data = updateProfileSchema.parse(body);

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: data.name,
        phone: data.phone || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        referralCode: true,
      },
    });

    return ok({ user: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
