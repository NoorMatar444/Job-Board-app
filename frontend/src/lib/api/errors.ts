import axios from "axios";

export type NestErrorBody = {
  statusCode?: number;
  message?: string | string[];
  error?: string;
};

export function readApiError(
  error: unknown,
  fallback = "Could not reach the server. Check your connection and try again.",
): string[] {
  if (axios.isAxiosError<NestErrorBody>(error) && error.response) {
    const message = error.response.data?.message ?? error.message;
    return Array.isArray(message) ? message : [message];
  }
  return [fallback];
}

export class ApiError extends Error {
  readonly status: number;
  readonly messages: string[];

  constructor(status: number, messages: string | string[], name = "ApiError") {
    const list = Array.isArray(messages) ? messages : [messages];
    super(list.join("; ") || `Request failed (${status})`);
    this.name = name;
    this.status = status;
    this.messages = list;
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    let body: NestErrorBody | undefined;
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      try {
        body = (await response.json()) as NestErrorBody;
      } catch {
        body = undefined;
      }
    }
    const message = body?.message ?? response.statusText ?? "Request failed";
    return new ApiError(response.status, message);
  }
}