import crypto from "crypto";
import prisma from "@/lib/prisma";
import { ok, handleApiError, AppError } from "@/lib/api-response";
import { hashToken } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { forgotPasswordSchema } from "@/lib/validators/auth";

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit(`forgot:${ip}`, 5, 60_000);
    if (!rl.allowed) {
      throw new AppError("Too many reset requests. Please try again later.", 429, "RATE_LIMITED");
    }

    const body = await request.json();
    const { email } = forgotPasswordSchema.parse(body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      });

      const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reset-password?token=${rawToken}`;
      if (process.env.RESEND_API_KEY && !process.env.RESEND_API_KEY.includes("placeholder")) {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM || "KOOKY + KIND <hello@kookykind.com>",
            to: [email],
            subject: "Reset your KOOKY + KIND password",
            html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. This link expires in 1 hour.</p>`,
          }),
        }).catch(() => {});
      } else if (process.env.NODE_ENV !== "production") {
        console.info(`[DEV_PASSWORD_RESET] ${email}: ${resetUrl}`);
      }
    }

    return ok({
      message: "If an account exists for that email, a password reset link has been sent.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
