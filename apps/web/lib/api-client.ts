const API_BASE = process.env.NEXT_PUBLIC_API_URL;

interface ErrorDetail {
  message: string;
  code?: string;
  limit?: number;
}

export class ApiError extends Error {
  readonly code?: string;
  readonly limit?: number;

  constructor(
    readonly status: number,
    { message, code, limit }: ErrorDetail,
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.limit = limit;
  }
}

/** `detail` is a string, a { code, message, limit } object, or a list for FastAPI's validation errors. */
async function readErrorDetail(res: Response): Promise<ErrorDetail> {
  const body: unknown = await res.json().catch(() => null);
  const detail = body && typeof body === "object" && "detail" in body ? body.detail : null;

  if (typeof detail === "string") return { message: detail };
  if (detail && typeof detail === "object" && "message" in detail && typeof detail.message === "string") {
    return {
      message: detail.message,
      code: "code" in detail && typeof detail.code === "string" ? detail.code : undefined,
      limit: "limit" in detail && typeof detail.limit === "number" ? detail.limit : undefined,
    };
  }
  return { message: "Something went wrong" };
}

export async function apiClient<T>(path: string, options: RequestInit & { token?: string } = {}): Promise<T> {
  const { token, headers, ...rest } = options;
  const isForm = rest.body instanceof FormData; // the browser sets this content type, with its boundary
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      ...(!isForm && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
  });
  if (!res.ok) throw new ApiError(res.status, await readErrorDetail(res));
  if (res.status === 204) return undefined as T;
  return res.json();
}
