import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

interface AuthStoredUser {
  name: string;
  phone: string;
  province: string;
  password: string;
}

interface CustomerUser {
  name: string;
  phone: string;
  province: string;
}

interface CustomerAuthContextValue {
  user: CustomerUser | null;
  isAuthenticated: boolean;
  login: (phone: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  register: (name: string, phone: string, province: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  logout: () => void;
}

const SESSION_KEY = "amo-customer-session-v1";

const CustomerAuthContext = createContext<CustomerAuthContextValue | undefined>(undefined);

const normalizePhone = (phone: string) => phone.replace(/\D/g, "");

export const CustomerAuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<CustomerUser | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) {
      return;
    }
    try {
      const parsed = JSON.parse(raw) as CustomerUser;
      if (parsed?.phone) {
        setUser({ name: parsed.name, phone: parsed.phone, province: parsed.province || "" });
      }
    } catch {
      window.localStorage.removeItem(SESSION_KEY);
    }
  }, []);

  const value = useMemo<CustomerAuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      login: async (phone, password) => {
        if (!isSupabaseConfigured || !supabase) {
          return { ok: false, message: "يرجى إعداد Supabase أولاً" };
        }

        const cleanPhone = normalizePhone(phone);
        const { data: found, error } = await supabase
          .from("users")
          .select("name, phone, province, password")
          .eq("phone", cleanPhone)
          .maybeSingle();

        if (error) {
          return { ok: false, message: "تعذر الاتصال بقاعدة البيانات" };
        }

        if (!found) {
          return { ok: false, message: "الحساب غير موجود" };
        }

        if (found.password !== password) {
          return { ok: false, message: "كلمة المرور غير صحيحة" };
        }

        const sessionUser = { name: found.name, phone: found.phone, province: found.province };
        setUser(sessionUser);
        if (typeof window !== "undefined") {
          window.localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
        }
        return { ok: true };
      },
      register: async (name, phone, province, password) => {
        if (!isSupabaseConfigured || !supabase) {
          return { ok: false, message: "يرجى إعداد Supabase أولاً" };
        }

        const cleanName = name.trim();
        const cleanPhone = normalizePhone(phone);
        const cleanProvince = province.trim();
        if (!cleanName || !cleanPhone || !cleanProvince || !password) {
          return { ok: false, message: "يرجى ملء جميع الحقول" };
        }
        if (cleanPhone.length < 8) {
          return { ok: false, message: "رقم الهاتف غير صالح" };
        }

        const { data: existing, error: checkError } = await supabase
          .from("users")
          .select("phone")
          .eq("phone", cleanPhone)
          .maybeSingle();

        if (checkError) {
          return { ok: false, message: "تعذر الاتصال بقاعدة البيانات" };
        }

        if (existing) {
          return { ok: false, message: "رقم الهاتف مسجل مسبقاً" };
        }

        const { error: insertError } = await supabase.from("users").insert({
          name: cleanName,
          phone: cleanPhone,
          province: cleanProvince,
          password,
          created_at: new Date().toISOString(),
        });

        if (insertError) {
          return { ok: false, message: "تعذر إنشاء الحساب" };
        }

        return { ok: true };
      },
      logout: () => {
        setUser(null);
        if (typeof window !== "undefined") {
          window.localStorage.removeItem(SESSION_KEY);
        }
      },
    }),
    [user]
  );

  return <CustomerAuthContext.Provider value={value}>{children}</CustomerAuthContext.Provider>;
};

export const useCustomerAuth = () => {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) {
    throw new Error("useCustomerAuth must be used within CustomerAuthProvider");
  }
  return ctx;
};
