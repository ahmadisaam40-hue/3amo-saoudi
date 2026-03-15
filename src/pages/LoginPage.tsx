import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LogIn } from "lucide-react";
import { toast } from "sonner";
import { useCustomerAuth } from "@/hooks/use-customer-auth";

const LoginPage = () => {
  const { isAuthenticated, login } = useCustomerAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ phone: "", password: "" });

  const redirectTo = useMemo(() => {
    const search = new URLSearchParams(location.search);
    return search.get("redirect") || "/";
  }, [location.search]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await login(form.phone, form.password);
    if (!result.ok) {
      toast.error(result.message || "تعذر تسجيل الدخول");
      return;
    }
    toast.success("تم تسجيل الدخول بنجاح");
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="min-h-screen py-10 flex items-center justify-center">
      <div className="container-app max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-3xl p-7"
        >
          <div className="flex items-center gap-2 mb-6">
            <span className="bg-primary/10 text-primary p-2 rounded-xl">
              <LogIn size={18} />
            </span>
            <h1 className="text-2xl font-black">تسجيل الدخول</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">رقم الهاتف</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
                placeholder="07xxxxxxxxx"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">كلمة المرور</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
                placeholder="••••••••"
                dir="ltr"
              />
            </div>
            <button type="submit" className="btn-primary w-full py-3 text-sm font-bold">
              دخول
            </button>
          </form>

          <p className="text-sm text-muted-foreground mt-4 text-center">
            لا يوجد حساب؟
            <Link to={`/register?redirect=${encodeURIComponent(redirectTo)}`} className="text-primary font-bold mr-1 hover:underline">
              إنشاء حساب
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
