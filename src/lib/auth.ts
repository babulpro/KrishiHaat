import {
  authRequest,
  apiGet,
  clearAuthToken,
  setAuthToken,
} from "@/lib/api";
import type { RegisterValues, LoginValues } from "@/lib/validators";
import type { Role, User } from "@/lib/types";

const TOKEN_STORAGE_KEY = "krishihaat_app_token";

interface SessionUser {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  image?: string;
  role?: string;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified?: boolean;
}

interface SessionResponse {
  session?: unknown;
  user?: SessionUser | null;
}

interface GoogleSignInResponse {
  url?: string;
  redirect?: boolean;
}

export interface AuthSession {
  user: User;
  token: string;
}

function normalizeRole(value?: string): Role {
  if (value === "operator" || value === "admin") return value;
  return "user";
}

function mapSessionUser(value: SessionUser): User | null {
  if (!value.email) return null;

  return {
    id: value.id,
    _id: value._id,
    name: value.name ?? "KrishiHaat User",
    email: value.email,
    image: value.image,
    role: normalizeRole(value.role),
    phone: value.phone,
    district: value.district,
    address: value.address,
    farmName: value.farmName,
    isVerified: value.isVerified,
  };
}

export function cacheToken(token: string) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function readCachedToken() {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
}

export function clearSession() {
  clearAuthToken();

  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function applyToken(token: string) {
  setAuthToken(token);
  cacheToken(token);
}

export async function restoreSession(): Promise<AuthSession | null> {
  try {
    const cached = readCachedToken();
    if (cached) setAuthToken(cached);

    let token: string | null = null;
    try {
      const tokenResult = await authRequest<{ token: string }>(
        "/api/auth-token",
      );
      token = tokenResult?.token ?? null;
    } catch {
      token = null;
    }

    if (!token) {
      clearSession();
      return null;
    }

    applyToken(token);

    let user: User | null = null;

    try {
      const profile = await apiGet<{ user: User }>("/api/users/me");
      if (profile?.user) user = profile.user;
    } catch {
      // Fall back to the BetterAuth session user below.
    }

    if (!user) {
      const session = await authRequest<SessionResponse | null>(
        "/api/auth/get-session",
      );
      user = session?.user ? mapSessionUser(session.user) : null;
    }

    if (!user) {
      clearSession();
      return null;
    }

    return { user, token };
  } catch {
    clearSession();
    return null;
  }
}

export async function signInWithEmail(values: LoginValues) {
  await authRequest("/api/auth/sign-in/email", {
    method: "POST",
    body: values,
  });

  const session = await restoreSession();
  if (!session) {
    throw new Error("You’re signed in, but we couldn’t finish loading your account. Please refresh the page.");
  }

  return session;
}

export async function signUpWithEmail(values: RegisterValues) {
  await authRequest("/api/auth/sign-up/email", {
    method: "POST",
    body: {
      name: values.name,
      email: values.email,
      password: values.password,
      phone: values.phone,
      district: values.district,
      address: values.address,
      farmName: values.farmName || undefined,
      role: values.role,
    },
  });

  const session = await restoreSession();
  if (!session) {
    throw new Error(
      "Your account was created, but we couldn’t finish signing you in. Please log in.",
    );
  }

  return session;
}

export async function changePassword(values: {
  currentPassword: string;
  newPassword: string;
}) {
  return authRequest<{ token?: string | null; user?: SessionUser }>(
    "/api/auth/change-password",
    {
      method: "POST",
      body: {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        revokeOtherSessions: true,
      },
    },
  );
}

export async function signOut() {
  try {
    await authRequest("/api/auth/sign-out", {
      method: "POST",
    });
  } catch {
    // Server session may already be gone or unreachable; local cleanup still runs.
  } finally {
    clearSession();
  }
}

export async function signInWithGoogle(callbackURL: string) {
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : new URL(callbackURL).origin;
  const errorPath =
    typeof window !== "undefined" &&
    window.location.pathname.startsWith("/register")
      ? "/register"
      : "/login";
  const errorCallbackURL = `${origin}${errorPath}?error=google`;

  const result = await authRequest<GoogleSignInResponse>(
    "/api/auth/sign-in/social",
    {
      method: "POST",
      body: {
        provider: "google",
        callbackURL,
        errorCallbackURL,
      },
    },
  );

  if (!result?.url) {
    throw new Error("Google sign-in could not be started.");
  }

  window.location.assign(result.url);
}
