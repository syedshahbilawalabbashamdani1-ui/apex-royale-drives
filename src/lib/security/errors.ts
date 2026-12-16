import { NextResponse } from "next/server";

/**
 * Base operational error for expected, client-safe API failures.
 */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string,
    public readonly details: unknown[] = [],
    public readonly isOperational = true,
  ) {
    super(message);
    this.name = new.target.name;
    Error.captureStackTrace?.(this, new.target);
  }
}

export class ValidationError extends AppError {
  constructor(message = "Invalid input", details: unknown[] = []) {
    super(message, 400, "VALIDATION_FAILED", details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication required") {
    super(message, 401, "UNAUTHORIZED");
  }
}

export class NotFoundError extends AppError {
  constructor(resource = "Resource") {
    super(`${resource} not found`, 404, "NOT_FOUND");
  }
}

export class RateLimitError extends AppError {
  constructor(
    message = "Too many requests. Please try again later.",
    public readonly retryAfterSeconds = 60,
  ) {
    super(message, 429, "RATE_LIMIT_EXCEEDED");
  }
}

/**
 * Formats an error into a safe JSON response without leaking stack traces
 * or internal paths in production.
 */
export function formatErrorResponse(err: unknown, requestId?: string) {
  if (err instanceof AppError && err.isOperational) {
    const headers: Record<string, string> = {};
    if (err instanceof RateLimitError) {
      headers["Retry-After"] = String(err.retryAfterSeconds);
    }
    return NextResponse.json(
      {
        error: {
          code: err.code,
          message: err.message,
          ...(err.details.length > 0 ? { details: err.details } : {}),
          ...(requestId ? { requestId } : {}),
        },
      },
      { status: err.statusCode, headers },
    );
  }

  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred.",
        ...(requestId ? { requestId } : {}),
      },
    },
    { status: 500 },
  );
}
