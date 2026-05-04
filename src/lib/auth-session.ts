import type { Session } from "@supabase/supabase-js";

const AUTH_SESSION_KEY = "authSession";

export type UserAccessProfile = {
  id?: string;
  full_name?: string | null;
  email?: string | null;
  mobile_number?: string | null;
  role_id?: number | null;
  role_name?: string | null;
};

export type LoginDetails = {
  authUserId: string;
  phone: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: number | null;
  expiresIn: number | null;
  tokenType: string | null;
};

export type ClientAuthSession = {
  login: LoginDetails;
  user: UserAccessProfile;
};

export class AuthSessionStore {
  private static notifySessionChange() {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("auth-session-updated"));
    }
  }

  static createFromSupabase(
    session: Session,
    userProfile: UserAccessProfile,
    phone: string,
  ): ClientAuthSession {
    return {
      login: {
        authUserId: session.user.id,
        phone,
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
        expiresAt: session.expires_at ?? null,
        expiresIn: session.expires_in ?? null,
        tokenType: session.token_type ?? null,
      },
      user: userProfile,
    };
  }

  static createLocal(
    userProfile: UserAccessProfile,
    phone: string,
  ): ClientAuthSession {
    return {
      login: {
        authUserId: userProfile.id ?? `local-${phone}`,
        phone,
        accessToken: "",
        refreshToken: "",
        expiresAt: null,
        expiresIn: null,
        tokenType: "local",
      },
      user: userProfile,
    };
  }

  static save(authSession: ClientAuthSession) {
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(authSession));
    sessionStorage.setItem("loggedInPhone", authSession.login.phone);
    sessionStorage.setItem("loggedInFullName", authSession.user.full_name?.trim() ?? "");
    sessionStorage.setItem("loggedInEmail", authSession.user.email?.trim() ?? "");
    this.notifySessionChange();
  }

  static get(): ClientAuthSession | null {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as ClientAuthSession;
    } catch {
      localStorage.removeItem(AUTH_SESSION_KEY);
      return null;
    }
  }

  static clear() {
    localStorage.removeItem(AUTH_SESSION_KEY);
    sessionStorage.removeItem("loggedInPhone");
    sessionStorage.removeItem("loggedInFullName");
    sessionStorage.removeItem("loggedInEmail");
    this.notifySessionChange();
  }
}
