import { unstable_rethrow } from "next/navigation";
import { failFrom } from "@/lib/action-result";
import type { ActionResult } from "@/types/actions";

/** Runs a Server Action or API call from the browser. Reports a dropped connection as a failed result. */
export async function runAction<T>(action: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    return await action();
  } catch (error) {
    unstable_rethrow(error); // let redirects through
    return failFrom(error);
  }
}
