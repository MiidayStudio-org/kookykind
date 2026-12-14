import prisma from "@/lib/prisma";
import { created, handleApiError, AppError } from "@/lib/api-response";
import { createSession, hashPassword } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validators/auth";
import { mergeGuestCartIntoUser } from "@/lib/services/cart-merge";

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit(`register:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      throw new AppError("Too many registration attempts. Please try again later.", 429, "RATE_LIMITED");
    }

    const body = await request.json();
    const data = registerSchema.parse(body);

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new AppError("An account with this email already exists", 409, "EMAIL_EXISTS");
    }

    const passwordHash = await hashPassword(data.password);

    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          phone: data.phone || null,
          passwordHash,
          role: "CUSTOMER",
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          referralCode: true,
          createdAt: true,
        },
      });

      await tx.loyaltyAccount.create({
        data: {
          userId: newUser.id,
          pointsBalance: 50,
          lifetimePoints: 50,
          transactions: {
            create: {
              type: "EARNED",
              points: 50,
              note: "Welcome bonus for joining KOOKY + KIND",
            },
          },
        },
      });

      if (data.referralCode) {
        const referrer = await tx.user.findUnique({
          where: { referralCode: data.referralCode },
        });
        if (referrer && referrer.id !== newUser.id) {
          await tx.referral.create({
            data: {
              referrerId: referrer.id,
              referredUserId: newUser.id,
            },
          });
        }
      }

      return newUser;
    });

    await createSession(user.id, {
      userAgent: request.headers.get("user-agent"),
      ipAddress: ip,
    });

    await mergeGuestCartIntoUser(user.id);

    return created({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
