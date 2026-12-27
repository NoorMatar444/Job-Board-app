const DEFAULT_API_URL = "http://localhost:3000/api";

export function getApiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL;
  return url.replace(/\/$/, "");
}

export function getSocketOrigin(): string {
  return getApiBaseUrl().replace(/\/api$/, "");
}
