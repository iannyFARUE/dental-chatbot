import { ApiError } from "@/lib/api-client";
import type { ActionFailure } from "@/types/actions";

export const GENERIC_ERROR = "Something went wrong. Please try again.";
export const INVALID_INPUT = "Check the form and try again.";

export const fail = (error: string): ActionFailure => ({ success: false, data: null, error });

/** API errors are written for users. Anything else gets a generic message. */
export function failFrom(error: unknown): ActionFailure {
  if (!(error instanceof ApiError)) return fail(GENERIC_ERROR);
  return { ...fail(error.message), code: error.code, limit: error.limit };
}
