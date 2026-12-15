import { z } from "zod";
import prisma from "@/lib/prisma";
import { created, handleApiError } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";

const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(100).optional().or(z.literal("")),
  comment: z.string().trim().min(5).max(1000),
});

export async function POST(request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const data = reviewSchema.parse(body);

    const review = await prisma.review.create({
      data: {
        productId: data.productId,
        userId: user.id,
        authorName: user.name,
        rating: data.rating,
        title: data.title || null,
        comment: data.comment,
        isApproved: true,
      },
    });

    return created({ review });
  } catch (err) {
    return handleApiError(err);
  }
}
