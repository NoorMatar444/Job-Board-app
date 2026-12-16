const ACCESS_TOKEN_KEY = 'job_board_access_token';
const REFRESH_TOKEN_KEY = 'job_board_refresh_token';

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
};

function canUseStorage(): boolean {
  return typeof window !== 'undefined';
}

export function getAccessToken(): string | null {
  if (!canUseStorage()) return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (!canUseStorage()) return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setAuthTokens(tokens: AuthTokens): void {
  if (!canUseStorage()) return;
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access_token);
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh_token);
}

export function clearAuthTokens(): void {
  if (!canUseStorage()) return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function hasAccessToken(): boolean {
  return Boolean(getAccessToken());
}
type TokenPayload = {
  sub?: string;
  role?: string;
};

export function getAccessRole(): string | null {
  const accessToken = getAccessToken();
  if (!accessToken) return null;

  try {
    const [, payloadPart] = accessToken.split(".");
    if (!payloadPart) return null;

    // atob only accept standard base64.
    const normalBase64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    // when the length is not multiple of for add =
    const missingPadding = (4 - (normalBase64.length % 4)) % 4;
    const paddedBase64 = normalBase64 + "=".repeat(missingPadding);

    // atob turns a base64 string back into normal text.
    const payloadText = atob(paddedBase64);
    const payload: TokenPayload = JSON.parse(payloadText);

    return payload.role ?? null;
  } catch {
    return null;
  }
}

