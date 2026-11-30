import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { logActivity } from "@/lib/activity";

export type AppRole =
  | "super_admin"
  | "principal"
  | "teacher"
  | "accountant"
  | "office_staff"
  | "student"
  | "guardian";

interface AuthCtx {
  user: User | null;
  session: Session | null;
  roles: AppRole[];
  loading: boolean;
  hasRole: (r: AppRole) => boolean;
  canManage: boolean;
  canManageFinance: boolean;
  canRecordAttendance: boolean;
  signOut: () => Promise<void>;
}

const MANAGER_ROLES: AppRole[] = ["super_admin", "principal", "office_staff"];
const FINANCE_ROLES: AppRole[] = ["super_admin", "principal", "accountant", "office_staff"];
const ATTENDANCE_ROLES: AppRole[] = ["super_admin", "principal", "office_staff", "teacher"];

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, sess) => {
      if (event === "SIGNED_IN" && sess?.user) {
        const k = `sem_login_${sess.user.id}`;
        // one login-history row per browser session
        if (!sessionStorage.getItem(k)) {
          sessionStorage.setItem(k, "1");
          setTimeout(() => void logActivity("auth.login", { userId: sess.user.id, description: sess.user.email ?? undefined }), 0);
        }
      }
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) {
        // defer supabase call to avoid deadlock inside the callback
        setTimeout(() => void loadRoles(sess.user.id), 0);
      } else {
        setRoles([]);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) void loadRoles(data.session.user.id);
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  async function loadRoles(userId: string) {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    setRoles((data ?? []).map((r) => r.role as AppRole));
  }

  const signOut = async () => {
    await supabase.auth.signOut();
    setRoles([]);
  };

  return (
    <Ctx.Provider
      value={{
        user,
        session,
        roles,
        loading,
        hasRole: (r) => roles.includes(r),
        canManage: roles.some((r) => MANAGER_ROLES.includes(r)),
        canManageFinance: roles.some((r) => FINANCE_ROLES.includes(r)),
        canRecordAttendance: roles.some((r) => ATTENDANCE_ROLES.includes(r)),
        signOut,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
