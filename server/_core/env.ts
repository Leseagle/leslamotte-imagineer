import crypto from "crypto";

export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
};

/** Returns lowercased admin emails configured via ADMIN_EMAILS (comma-separated). */
export function getAllowedAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** Returns configured ADMIN_PASSWORD (never falls back to a hardcoded password). */
export function getAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD ?? "").trim();
}

/** Returns configured PRIVATE_CONTACTS_TOKEN (never falls back to a hardcoded token). */
export function getPrivateContactsToken(): string {
  return (process.env.PRIVATE_CONTACTS_TOKEN ?? "").trim();
}

/** Constant-time string comparison using SHA-256 digests to avoid length/timing leaks. */
export function timingSafeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}
