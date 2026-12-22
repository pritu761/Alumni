import { SignJWT, jwtVerify, type JWTPayload } from "jose";

export interface SessionPayload extends JWTPayload {
  userId: number;
  email: string;
  name: string;
  role: "ADMIN" | "USER";
  accountType: "ALUMNI" | "STUDENT" | "RECRUITER";
}

export const AUTH_COOKIE_NAME = "auth-token";
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 16) {
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable must be set (minimum 16 characters) in production.");
  }
  // Ephemeral-safe development fallback only when JWT_SECRET is not configured locally.
  return new TextEncoder().encode("alumni-network-local-dev-secret-change-in-prod");
}

export async function signSessionToken(payload: Omit<SessionPayload, keyof JWTPayload>): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${AUTH_COOKIE_MAX_AGE}s`)
    .sign(getSecretKey());
}

export async function verifyJWT(token: string): Promise<SessionPayload> {
  const { payload } = await jwtVerify(token, getSecretKey(), {
    algorithms: ["HS256"],
  });
  if (typeof payload.userId !== "number" || typeof payload.email !== "string") {
    throw new Error("Invalid session payload");
  }
  return payload as SessionPayload;
}
