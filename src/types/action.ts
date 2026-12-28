import type { z } from "zod";

/** Discriminated union returned by every Server Action. */
export type ActionResult<T = undefined> =
  | {
      success: true;
      message: string;
      data: T;
    }
  | {
      success: false;
      message: string;
      /** Field-level validation errors keyed by form field name. */
      fieldErrors?: Record<string, string[]>;
    };

/** Common helper for typing `z.infer` where needed in action modules. */
export type InferSchema<T extends z.ZodType> = z.infer<T>;
