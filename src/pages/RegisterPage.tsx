import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useCustomerAuth } from "@/hooks/use-customer-auth";

const IRAQ_PROVINCES = [
  "بغداد",
  "البصرة",
  "نينوى",
  "أربيل",
  "النجف",
  "كربلاء",
  "الأنبار",
  "ذي قار",
  "كركوك",
  "السليمانية",
  "ديالى",
  "بابل",
  "واسط",
  "صلاح الدين",
  "الديوانية",
  "ميسان",
  "المثنى",
  "دهوك",
];

const RegisterPage = () => {
  const { register } = useCustomerAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", phone: "", province: "", password: "", confirmPassword: "" });

  const redirectTo = useMemo(() => {
    const search = new URLSearchParams(location.search);
    return search.get("redirect") || "/";
  }, [location.search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error("كلمتا المرور غير متطابقتين");
      return;
    }
    const result = await register(form.name, form.phone, form.province, form.password);
    if (!result.ok) {
      toast.error(result.message || "تعذر إنشاء الحساب");
      return;
    }
    toast.success("تم إنشاء الحساب، يمكنك تسجيل الدخول الآن");
    navigate(`/login?redirect=${encodeURIComponent(redirectTo)}`, { replace: true });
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
              <UserPlus size={18} />
            </span>
            <h1 className="text-2xl font-black">إنشاء حساب</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">الاسم</label>
              <input
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
                placeholder="اسمك الكامل"
              />
            </div>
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
              <label className="block text-sm font-semibold mb-1.5">المحافظة</label>
              <select
                value={form.province}
                onChange={(e) => setForm((prev) => ({ ...prev, province: e.target.value }))}
                className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">اختر المحافظة</option>
                {IRAQ_PROVINCES.map((province) => (
                  <option key={province} value={province}>
                    {province}
                  </option>
                ))}
              </select>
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
            <div>
              <label className="block text-sm font-semibold mb-1.5">تأكيد كلمة المرور</label>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(e) => setForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
                placeholder="••••••••"
                dir="ltr"
              />
            </div>
            <button type="submit" className="btn-primary w-full py-3 text-sm font-bold">
              إنشاء الحساب
            </button>
          </form>

          <p className="text-sm text-muted-foreground mt-4 text-center">
            لديك حساب بالفعل؟
            <Link to={`/login?redirect=${encodeURIComponent(redirectTo)}`} className="text-primary font-bold mr-1 hover:underline">
              تسجيل الدخول
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;
