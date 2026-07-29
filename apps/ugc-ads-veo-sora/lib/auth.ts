import { createHash } from "crypto";

export const AUTH_COOKIE = "novapul_auth";

function expectedToken(): string | null {
  const password = process.env.APP_PASSWORD;
  if (!password) return null;
  return createHash("sha256").update(password).digest("hex");
}

export function tokenForPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

export function isValidPassword(password: string): boolean {
  const expected = expectedToken();
  return expected !== null && tokenForPassword(password) === expected;
}

export function isValidToken(token: string | undefined): boolean {
  const expected = expectedToken();
  return expected !== null && token === expected;
}
