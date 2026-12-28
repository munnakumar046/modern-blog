import { z } from "zod";

/**
 * Converts a ZodError into a plain `{ field: [messages] }` map that can be
 * returned from Server Actions and mapped onto React Hook Form fields.
 */
export function zodFieldErrors(error: z.ZodError): Record<string, string[]> {
  const flattened = z.flattenError(error);
  const fieldErrors: Record<string, string[]> = {};

  for (const [field, messages] of Object.entries(flattened.fieldErrors)) {
    if (!Array.isArray(messages)) continue;
    const cleaned = messages.filter(
      (message): message is string => typeof message === "string",
    );
    if (cleaned.length > 0) fieldErrors[field] = cleaned;
  }

  return fieldErrors;
}

/** First error message for a field, or a generic fallback. */
export function firstFieldError(
  fieldErrors: Record<string, string[]> | undefined,
  field: string,
): string | undefined {
  return fieldErrors?.[field]?.[0];
}
