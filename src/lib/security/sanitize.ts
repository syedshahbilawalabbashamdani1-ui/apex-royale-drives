import { z } from "zod";
import { ValidationError } from "./errors";

const DEFAULT_MAX_BODY_BYTES = 32 * 1024; // 32 KB

/**
 * Strips ASCII control characters and trims whitespace from user-supplied text.
 */
export function sanitizeText(input: string): string {
  return input.replace(/[\u0000-\u001F\u007F]/g, "").trim();
}

/**
 * Validates that a redirect target is either a relative path or an explicitly
 * allowlisted origin, preventing open-redirect vulnerabilities.
 */
export function isSafeRedirectUrl(
  target: string,
  allowedOrigins: string[] = [],
): boolean {
  if (target.startsWith("/") && !target.startsWith("//")) {
    return true;
  }
  try {
    const parsed = new URL(target);
    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      allowedOrigins.includes(parsed.origin)
    );
  } catch {
    return false;
  }
}

/**
 * Parses and validates a JSON request body against a Zod schema with a size cap.
 */
export async function parseJsonBody<T extends z.ZodTypeAny>(
  request: Request,
  schema: T,
  maxBytes = DEFAULT_MAX_BODY_BYTES,
): Promise<z.infer<T>> {
  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > maxBytes) {
    throw new ValidationError("Request payload exceeds maximum allowed size.");
  }

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new ValidationError("Malformed JSON payload.");
  }

  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new ValidationError(
      "Validation failed",
      parsed.error.issues.map((issue) => ({
        path: issue.path,
        message: issue.message,
      })),
    );
  }

  return parsed.data;
}
