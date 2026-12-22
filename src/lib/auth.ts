import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_MAX_AGE, AUTH_COOKIE_NAME, verifyJWT, type SessionPayload } from "@/lib/jwt";

export type SafeUser = {
  id: number;
  email: string;
  name: string;
  role: "ADMIN" | "USER";
  accountType: "ALUMNI" | "STUDENT" | "RECRUITER";
  graduationYear: number | null;
  department: string | null;
  currentJobTitle: string | null;
  currentCompany: string | null;
  location: string | null;
  bio: string | null;
  skills: string[];
  linkedIn: string | null;
  github: string | null;
  website: string | null;
  avatarUrl: string | null;
  isMentor: boolean;
  isVerified: boolean;
  createdAt: string;
};

export function parseSkills(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

export function serializeSkills(skills: string[] | string | null | undefined): string | null {
  if (!skills) return null;
  const list = Array.isArray(skills)
    ? skills
    : skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
  const unique = Array.from(new Set(list.map((s) => s.trim()).filter(Boolean))).slice(0, 20);
  return unique.length > 0 ? JSON.stringify(unique) : null;
}

export const userPublicSelect = {
  id: true,
  name: true,
  role: true,
  accountType: true,
  graduationYear: true,
  department: true,
  currentJobTitle: true,
  currentCompany: true,
  location: true,
  bio: true,
  skills: true,
  linkedIn: true,
  github: true,
  website: true,
  avatarUrl: true,
  isMentor: true,
  isVerified: true,
  createdAt: true,
} as const;

export const userSelfSelect = {
  ...userPublicSelect,
  email: true,
} as const;

export function formatSafeUser(user: {
  id: number;
  email: string;
  name: string;
  role: "ADMIN" | "USER";
  accountType: "ALUMNI" | "STUDENT" | "RECRUITER";
  graduationYear: number | null;
  department: string | null;
  currentJobTitle: string | null;
  currentCompany: string | null;
  location: string | null;
  bio: string | null;
  skills: string | null;
  linkedIn: string | null;
  github: string | null;
  website: string | null;
  avatarUrl: string | null;
  isMentor: boolean;
  isVerified: boolean;
  createdAt: Date;
}): SafeUser {
  return {
    ...user,
    skills: parseSkills(user.skills),
    createdAt: user.createdAt.toISOString(),
  };
}

export function extractTokenFromRequest(request: NextRequest | Request): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  if ("cookies" in request && typeof request.cookies?.get === "function") {
    return request.cookies.get(AUTH_COOKIE_NAME)?.value ?? null;
  }
  const cookieHeader = request.headers.get("cookie") || "";
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${AUTH_COOKIE_NAME}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export async function getSession(request?: NextRequest | Request): Promise<SessionPayload | null> {
  try {
    let token: string | null = null;
    if (request) {
      token = extractTokenFromRequest(request);
    } else {
      const store = await cookies();
      token = store.get(AUTH_COOKIE_NAME)?.value ?? null;
    }
    if (!token) return null;
    return await verifyJWT(token);
  } catch {
    return null;
  }
}

export async function requireAuth(request: NextRequest | Request): Promise<{ session: SessionPayload } | { response: NextResponse }> {
  const session = await getSession(request);
  if (!session) {
    return {
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, name: true, role: true, accountType: true },
  });
  if (!user) {
    return {
      response: NextResponse.json({ error: "Session user no longer exists" }, { status: 401 }),
    };
  }
  return {
    session: {
      ...session,
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      accountType: user.accountType,
    },
  };
}

export async function requireAdmin(request: NextRequest | Request): Promise<{ session: SessionPayload } | { response: NextResponse }> {
  const auth = await requireAuth(request);
  if ("response" in auth) return auth;
  if (auth.session.role !== "ADMIN") {
    return {
      response: NextResponse.json({ error: "Administrator access required" }, { status: 403 }),
    };
  }
  return auth;
}

function shouldUseSecureCookie(request?: Request): boolean {
  if (process.env.FORCE_SECURE_COOKIES === "true") return true;
  if (request) {
    const proto = request.headers.get("x-forwarded-proto");
    if (proto) return proto.split(",")[0].trim() === "https";
    return request.url.startsWith("https://");
  }
  return process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://") ?? false;
}

export function setAuthCookie(response: NextResponse, token: string, request?: Request): NextResponse {
  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(request),
    path: "/",
    maxAge: AUTH_COOKIE_MAX_AGE,
  });
  return response;
}

export function clearAuthCookie(response: NextResponse, request?: Request): NextResponse {
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(request),
    path: "/",
    maxAge: 0,
  });
  return response;
}
