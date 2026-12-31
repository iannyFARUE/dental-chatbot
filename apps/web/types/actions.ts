export interface ActionFailure {
  success: false;
  data: null;
  error: string;
  code?: string; // from the API, e.g. "plan_limit_reached"
  limit?: number;
}

export type ActionResult<T = null> = { success: true; data: T; error: null } | ActionFailure;
