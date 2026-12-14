import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(message, status = 400, code = "BAD_REQUEST", details = null) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function ok(data, status = 200, meta = undefined) {
  return NextResponse.json(
    meta ? { success: true, data, meta } : { success: true, data },
    { status }
  );
}

export function created(data) {
  return ok(data, 201);
}

export function fail(message, status = 400, code = "ERROR", details = undefined) {
  return NextResponse.json(
    {
      success: false,
      error: {
        message,
        code,
        ...(details ? { details } : {}),
      },
    },
    { status }
  );
}

export function handleApiError(err) {
  if (err instanceof AppError) {
    return fail(err.message, err.status, err.code, err.details);
  }

  if (err instanceof ZodError) {
    return fail(
      "Validation failed",
      422,
      "VALIDATION_ERROR",
      err.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  if (err?.code === "P2002") {
    return fail("A record with that unique value already exists", 409, "CONFLICT");
  }

  if (err?.code === "P2025") {
    return fail("Requested record was not found", 404, "NOT_FOUND");
  }

  console.error("[API_ERROR]", err);
  return fail("Internal server error", 500, "INTERNAL_ERROR");
}
