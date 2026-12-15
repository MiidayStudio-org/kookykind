import prisma from "@/lib/prisma";
import { ok, created, handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { addressSchema } from "@/lib/validators/auth";

export async function GET() {
  try {
    const user = await requireAuth();
    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
    return ok({ addresses });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const data = addressSchema.parse(body);

    const address = await prisma.$transaction(async (tx) => {
      if (data.isDefault) {
        await tx.address.updateMany({
          where: { userId: user.id },
          data: { isDefault: false },
        });
      }
      return tx.address.create({
        data: { ...data, userId: user.id, line2: data.line2 || null },
      });
    });

    return created({ address });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (id) {
      await prisma.address.deleteMany({ where: { id, userId: user.id } });
    }
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
