import prisma from "@/lib/prisma";
import { ok, handleApiError, AppError } from "@/lib/api-response";
import { createSession, verifyPassword } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validators/auth";
import { mergeGuestCartIntoUser } from "@/lib/services/cart-merge";

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit(`login:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      throw new AppError("Too many login attempts. Please wait a minute.", 429, "RATE_LIMITED");
    }

    const body = await request.json();
    const data = loginSchema.parse(body);

    const userRecord = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!userRecord || !(await verifyPassword(data.password, userRecord.passwordHash))) {
      throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
    }

    await createSession(userRecord.id, {
      userAgent: request.headers.get("user-agent"),
      ipAddress: ip,
    });

    await mergeGuestCartIntoUser(userRecord.id);

    return ok({
      user: {
        id: userRecord.id,
        name: userRecord.name,
        email: userRecord.email,
        phone: userRecord.phone,
        role: userRecord.role,
        referralCode: userRecord.referralCode,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
