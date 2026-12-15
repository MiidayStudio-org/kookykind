import { z } from "zod";
import prisma from "@/lib/prisma";
import { ok, handleApiError } from "@/lib/api-response";

const subscribeSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  source: z.string().trim().max(40).optional().default("homepage"),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, source } = subscribeSchema.parse(body);

    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { isActive: true },
      create: { email, source },
    });

    return ok({ subscribed: true, message: "Welcome to the Secret Drop list!" });
  } catch (err) {
    return handleApiError(err);
  }
}
