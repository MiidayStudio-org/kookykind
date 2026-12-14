import { ok, handleApiError } from "@/lib/api-response";
import { destroyCurrentSession } from "@/lib/auth";

export async function POST() {
  try {
    await destroyCurrentSession();
    return ok({ loggedOut: true });
  } catch (err) {
    return handleApiError(err);
  }
}
