import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthSessionStore, type ClientAuthSession } from "@/lib/auth-session";

const formatPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, "");

  if (digits.length === 10) {
    return `+91 ${digits}`;
  }

  return phone;
};

const getInitials = (fullName?: string | null, email?: string | null) => {
  const normalizedName = fullName?.trim();

  if (normalizedName) {
    const parts = normalizedName.split(/\s+/).filter(Boolean);
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }

    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }

  const normalizedEmail = email?.trim();
  if (normalizedEmail) {
    return normalizedEmail.slice(0, 2).toUpperCase();
  }

  return "U";
};

const AppHeader = () => {
  const navigate = useNavigate();
  const [authSession, setAuthSession] = useState<ClientAuthSession | null>(null);

  useEffect(() => {
    const updateSession = () => {
      const storedSession = AuthSessionStore.get();

      if (!storedSession) {
        navigate("/", { replace: true });
        return;
      }

      setAuthSession(storedSession);
    };

    updateSession();
    window.addEventListener("auth-session-updated", updateSession);

    return () => {
      window.removeEventListener("auth-session-updated", updateSession);
    };
  }, [navigate]);

  if (!authSession) {
    return null;
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-900 bg-[#0a174e]">
      <div className="mx-auto flex w-5/6 items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <img src="/JHSETrust.png" alt="Admissions Center logo" className="h-10 w-10 rounded-lg" />
          <h1
            className="text-xl font-bold text-white cursor-pointer hover:underline"
            onClick={() => navigate("/dashboard")}
            title="Go to Dashboard"
          >
            MUCC Admissions Center
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-white bg-[#11235a] px-2 py-1 rounded mr-1">
            {authSession.user.role_name || "Role"}
          </span>
          <p className="text-sm font-medium text-white">{formatPhone(authSession.login.phone)}</p>
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-semibold text-[#0a174e]"
            title={authSession.user.full_name?.trim() || authSession.user.email?.trim() || "User"}
            aria-label="User initials"
          >
            {getInitials(authSession.user.full_name, authSession.user.email)}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
