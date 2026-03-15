import { useState } from "react";
import { motion } from "framer-motion";
import { Package, ShoppingCart, Users, TrendingUp, Plus, Edit, Trash2, Eye, X, Clock, Gavel, Lock } from "lucide-react";
import { products as initialProducts, categories, type Product } from "@/data/products";
import { removeAuctionLot, upsertAuctionLot } from "@/lib/auction-store";
import { getAllOrders, type CustomerOrder } from "@/lib/customer-cart-store";
import { toast } from "sonner";

const stats = [
  { label: "إجمالي المنتجات", value: initialProducts.length, icon: <Package size={22} />, color: "text-primary" },
  { label: "طلبات اليوم", value: 12, icon: <ShoppingCart size={22} />, color: "text-accent" },
  { label: "العملاء", value: 340, icon: <Users size={22} />, color: "text-gold" },
  { label: "المبيعات (دينار)", value: "24,500", icon: <TrendingUp size={22} />, color: "text-destructive" },
];

const generateId = (cat: string) =>
  `${cat.slice(0, 2).toUpperCase()}${Math.floor(1000 + Math.random() * 9000)}`;
const FIXED_AUCTION_DURATION_MINUTES = 2;

const getDefaultStartDateTime = () => {
  const date = new Date(Date.now() + 30 * 60 * 1000);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 16);
};

const emptyForm = {
  name: "",
  category: "electronics",
  subcategory: "",
  price: "",
  originalPrice: "",
  isAuction: false,
  startingBid: "",
  reservePrice: "",
  auctionStartDateTime: getDefaultStartDateTime(),
  stock: "1",
  image: "",
  description: "",
};

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

const AdminDashboard = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState<"products" | "orders">("products");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [productsList, setProductsList] = useState<Product[]>(initialProducts);
  const [ordersList, setOrdersList] = useState<CustomerOrder[]>([]);

  const selectedCategory = categories.find(c => c.id === form.category);
  const hasSubcategories = selectedCategory && 'subcategories' in selectedCategory && selectedCategory.subcategories;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category) {
      toast.error("يرجى ملء الحقول المطلوبة");
      return;
    }
    if (form.isAuction && !form.startingBid) {
      toast.error("يرجى تحديد سعر بدء المزاد");
      return;
    }
    if (form.isAuction && !form.auctionStartDateTime) {
      toast.error("يرجى تحديد موعد المزاد");
      return;
    }

    const auctionStart = form.isAuction ? new Date(form.auctionStartDateTime).toISOString() : undefined;
    const auctionDuration = form.isAuction ? FIXED_AUCTION_DURATION_MINUTES : undefined;
    const auctionEnd = form.isAuction
      ? new Date(new Date(auctionStart as string).getTime() + (auctionDuration as number) * 60 * 1000).toISOString()
      : undefined;

    const newProduct: Product = {
      id: generateId(form.category),
      name: form.name,
      category: form.category,
      subcategory: form.subcategory || undefined,
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
      isAuction: form.isAuction,
      startingBid: form.isAuction ? Number(form.startingBid) : undefined,
      currentBid: form.isAuction ? Number(form.startingBid) : undefined,
      reservePrice: form.isAuction && form.reservePrice ? Number(form.reservePrice) : undefined,
      auctionStartTime: auctionStart,
      auctionDurationMinutes: auctionDuration,
      auctionEndTime: auctionEnd,
      stock: Number(form.stock),
      status: "available",
      image: form.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
      description: form.description,
    };

    setProductsList(prev => [newProduct, ...prev]);
    if (newProduct.isAuction) {
      upsertAuctionLot(newProduct);
    }
    setForm(emptyForm);
    setShowForm(false);
    toast.success(`تم إضافة المنتج: ${newProduct.name} (${newProduct.id})`);
  };

  const handleDelete = (id: string) => {
    setProductsList(prev => prev.filter(p => p.id !== id));
    removeAuctionLot(id);
    toast.success("تم حذف المنتج");
  };

  const refreshOrders = async () => {
    try {
      const orders = await getAllOrders();
      setOrdersList(orders);
    } catch {
      toast.error("تعذر تحميل الطلبات. تأكد من إعداد Supabase");
      setOrdersList([]);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginForm.username === ADMIN_USERNAME && loginForm.password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setLoginError("");
    } else {
      setLoginError("اسم المستخدم أو كلمة المرور غير صحيحة");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center py-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-3xl p-8 w-full max-w-sm border border-border shadow-lg"
        >
          <div className="flex flex-col items-center mb-6">
            <div className="bg-primary/10 p-4 rounded-2xl mb-4">
              <Lock size={32} className="text-primary" />
            </div>
            <h1 className="text-2xl font-black text-foreground">لوحة التحكم</h1>
            <p className="text-sm text-muted-foreground mt-1">يرجى تسجيل الدخول للمتابعة</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">اسم المستخدم</label>
              <input
                type="text"
                value={loginForm.username}
                onChange={(e) => setLoginForm(f => ({ ...f, username: e.target.value }))}
                className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
                placeholder="أدخل اسم المستخدم"
                autoComplete="username"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">كلمة المرور</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm(f => ({ ...f, password: e.target.value }))}
                className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
                placeholder="أدخل كلمة المرور"
                autoComplete="current-password"
              />
            </div>
            {loginError && (
              <p className="text-destructive text-sm font-semibold text-center">{loginError}</p>
            )}
            <button type="submit" className="btn-primary w-full py-3 text-sm font-bold">
              دخول
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container-app">
        <h1 className="section-title mb-8">لوحة التحكم</h1>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-card rounded-2xl p-5 border border-border"
            >
              <div className="flex items-center justify-between mb-3">
                <span className={stat.color}>{stat.icon}</span>
              </div>
              <p className="text-2xl font-black text-foreground tabular-nums">{stat.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab("products")}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === "products" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
            }`}
          >
            المنتجات
          </button>
          <button
            onClick={() => {
              setActiveTab("orders");
              void refreshOrders();
            }}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === "orders" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
            }`}
          >
            الطلبات
          </button>
        </div>

        {activeTab === "products" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">{productsList.length} منتج</p>
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary text-sm py-2 px-4 flex items-center gap-2"
              >
                <Plus size={16} />
                إضافة منتج
              </button>
            </div>

            {/* Add Product Form Modal */}
            {showForm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="fixed inset-0 z-50 bg-foreground/40 flex items-center justify-center p-4"
                onClick={(e) => e.target === e.currentTarget && setShowForm(false)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="bg-card rounded-3xl p-6 sm:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-border"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-display font-bold text-xl">إضافة منتج جديد</h2>
                    <button onClick={() => setShowForm(false)} className="p-2 rounded-xl hover:bg-secondary transition-colors">
                      <X size={20} />
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-semibold mb-1.5">اسم المنتج *</label>
                      <input
                        value={form.name}
                        onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                        className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
                        placeholder="مثال: سماعات سوني WH-1000XM5"
                      />
                    </div>

                    {/* Category + Subcategory */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold mb-1.5">التصنيف *</label>
                        <select
                          value={form.category}
                          onChange={(e) => setForm(f => ({ ...f, category: e.target.value, subcategory: "" }))}
                          className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
                        >
                          {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                        </select>
                      </div>
                      {hasSubcategories && (
                        <div>
                          <label className="block text-sm font-semibold mb-1.5">التصنيف الفرعي</label>
                          <select
                            value={form.subcategory}
                            onChange={(e) => setForm(f => ({ ...f, subcategory: e.target.value }))}
                            className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
                          >
                            <option value="">اختر</option>
                            {(selectedCategory as any).subcategories.map((sub: { id: string; name: string }) => (
                              <option key={sub.id} value={sub.id}>{sub.name}</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    {/* Price + Original Price */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold mb-1.5">السعر (دينار) *</label>
                        <input
                          type="number"
                          value={form.price}
                          onChange={(e) => setForm(f => ({ ...f, price: e.target.value }))}
                          className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary tabular-nums"
                          dir="ltr"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold mb-1.5">السعر الأصلي (اختياري)</label>
                        <input
                          type="number"
                          value={form.originalPrice}
                          onChange={(e) => setForm(f => ({ ...f, originalPrice: e.target.value }))}
                          className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary tabular-nums"
                          dir="ltr"
                          placeholder="0"
                        />
                      </div>
                    </div>

                    {/* Stock */}
                    <div>
                      <label className="block text-sm font-semibold mb-1.5">الكمية المتوفرة</label>
                      <input
                        type="number"
                        value={form.stock}
                        onChange={(e) => setForm(f => ({ ...f, stock: e.target.value }))}
                        className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary tabular-nums"
                        dir="ltr"
                        min="0"
                      />
                    </div>

                    {/* Auction toggle */}
                    <div className="bg-muted rounded-2xl p-5 space-y-4">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.isAuction}
                          onChange={(e) => setForm(f => ({ ...f, isAuction: e.target.checked }))}
                          className="w-5 h-5 rounded accent-primary"
                        />
                        <div className="flex items-center gap-2">
                          <Gavel size={18} className="text-gold" />
                          <span className="font-semibold">تفعيل المزاد</span>
                        </div>
                      </label>

                      {form.isAuction && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="space-y-4 pt-2"
                        >
                          {/* Starting bid */}
                          <div>
                            <label className="block text-sm font-semibold mb-1.5">سعر بدء المزاد (دينار) *</label>
                            <input
                              type="number"
                              value={form.startingBid}
                              onChange={(e) => setForm(f => ({ ...f, startingBid: e.target.value }))}
                              className="w-full bg-card rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary tabular-nums"
                              dir="ltr"
                              placeholder="سعر البدء"
                            />
                          </div>

                          {/* Reserve price (hidden from customer) */}
                          <div>
                            <label className="block text-sm font-semibold mb-1.5 flex items-center gap-2">
                              الحد الأدنى للقبول (دينار)
                              <span className="text-xs bg-destructive/10 text-destructive px-2 py-0.5 rounded-full">مخفي عن العميل</span>
                            </label>
                            <input
                              type="number"
                              value={form.reservePrice}
                              onChange={(e) => setForm(f => ({ ...f, reservePrice: e.target.value }))}
                              className="w-full bg-card rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary tabular-nums"
                              dir="ltr"
                              placeholder="أقل مبلغ مقبول للبيع"
                            />
                            <p className="text-xs text-muted-foreground mt-1">
                              إذا كانت المزايدة أقل من هذا المبلغ، سيتم رفضها تلقائياً
                            </p>
                          </div>

                          {/* Auction schedule */}
                          <div>
                            <label className="block text-sm font-semibold mb-1.5 flex items-center gap-2">
                              <Clock size={16} className="text-primary" />
                              موعد المزاد
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="text-xs text-muted-foreground">تاريخ ووقت بدء المزاد</label>
                                <input
                                  type="datetime-local"
                                  value={form.auctionStartDateTime}
                                  onChange={(e) => setForm(f => ({ ...f, auctionStartDateTime: e.target.value }))}
                                  className="w-full bg-card rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary tabular-nums"
                                />
                              </div>
                              <div>
                                <label className="text-xs text-muted-foreground">مدة عرض المنتج</label>
                                <input
                                  type="text"
                                  value="دقيقتان"
                                  readOnly
                                  className="w-full bg-card rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary tabular-nums"
                                />
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                              عند انتهاء الوقت بدون بيع، يرجع المنتج تلقائياً لآخر طابور المزادات.
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </div>

                    {/* Image Upload */}
                    <div>
                      <label className="block text-sm font-semibold mb-1.5">صورة المنتج</label>
                      <label className="flex flex-col items-center justify-center w-full h-36 bg-muted rounded-xl border-2 border-dashed border-border cursor-pointer hover:border-primary transition-colors overflow-hidden relative">
                        {form.image ? (
                          <>
                            <img src={form.image} alt="معاينة" className="absolute inset-0 w-full h-full object-cover rounded-xl" />
                            <span className="relative z-10 bg-black/50 text-white text-xs px-3 py-1 rounded-full">تغيير الصورة</span>
                          </>
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                            <span className="text-sm font-medium">اضغط لرفع صورة</span>
                            <span className="text-xs">PNG, JPG, WEBP</span>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (ev) => setForm(f => ({ ...f, image: ev.target?.result as string }));
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-sm font-semibold mb-1.5">الوصف</label>
                      <textarea
                        value={form.description}
                        onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                        rows={3}
                        className="w-full bg-muted rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary resize-none"
                        placeholder="وصف المنتج..."
                      />
                    </div>

                    {/* Submit */}
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      type="submit"
                      className="w-full btn-primary text-base py-4"
                    >
                      إضافة المنتج
                    </motion.button>
                  </form>
                </motion.div>
              </motion.div>
            )}

            {/* Products table */}
            <div className="bg-card rounded-2xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-right p-4 font-semibold text-muted-foreground">الكود</th>
                      <th className="text-right p-4 font-semibold text-muted-foreground">المنتج</th>
                      <th className="text-right p-4 font-semibold text-muted-foreground">التصنيف</th>
                      <th className="text-right p-4 font-semibold text-muted-foreground">السعر</th>
                      <th className="text-right p-4 font-semibold text-muted-foreground">المخزون</th>
                      <th className="text-right p-4 font-semibold text-muted-foreground">المزاد</th>
                      <th className="text-right p-4 font-semibold text-muted-foreground">الحالة</th>
                      <th className="text-right p-4 font-semibold text-muted-foreground">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productsList.map((p) => {
                      const catName = categories.find(c => c.id === p.category)?.name || p.category;
                      return (
                        <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                          <td className="p-4 font-mono text-xs font-bold text-primary">{p.id}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                              <span className="font-semibold text-foreground line-clamp-1">{p.name}</span>
                            </div>
                          </td>
                          <td className="p-4 text-muted-foreground text-xs">{catName}</td>
                          <td className="p-4 font-bold tabular-nums">{p.price.toLocaleString()} د</td>
                          <td className="p-4 tabular-nums">{p.stock}</td>
                          <td className="p-4">
                            {p.isAuction ? (
                              <span className="badge-stock bg-gold/10 text-gold">
                                <Gavel size={12} /> مزاد
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </td>
                          <td className="p-4">
                            <span className={`badge-stock ${
                              p.status === "available" ? "bg-accent/10 text-accent" :
                              p.status === "pending" ? "bg-gold/10 text-gold" :
                              "bg-muted text-muted-foreground"
                            }`}>
                              {p.status === "available" ? "متوفر" : p.status === "pending" ? "معلّق" : "مباع"}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-1">
                              <button className="p-1.5 rounded-lg hover:bg-secondary transition-colors"><Eye size={16} className="text-muted-foreground" /></button>
                              <button className="p-1.5 rounded-lg hover:bg-secondary transition-colors"><Edit size={16} className="text-muted-foreground" /></button>
                              <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"><Trash2 size={16} className="text-destructive" /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            {ordersList.length === 0 ? (
              <div className="p-8 text-center">
                <ShoppingCart size={48} className="mx-auto text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground">لا توجد طلبات حالياً</p>
                <p className="text-sm text-muted-foreground mt-1">ستظهر هنا مشتريات الزبائن المباشرة ومشتريات المزاد</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-right p-4 font-semibold text-muted-foreground">المنتج</th>
                      <th className="text-right p-4 font-semibold text-muted-foreground">النوع</th>
                      <th className="text-right p-4 font-semibold text-muted-foreground">السعر</th>
                      <th className="text-right p-4 font-semibold text-muted-foreground">الزبون</th>
                      <th className="text-right p-4 font-semibold text-muted-foreground">الهاتف</th>
                      <th className="text-right p-4 font-semibold text-muted-foreground">المحافظة</th>
                      <th className="text-right p-4 font-semibold text-muted-foreground">الوقت</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordersList.map((order) => (
                      <tr key={order.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img src={order.productImage} alt={order.productName} className="w-10 h-10 rounded-lg object-cover" />
                            <div>
                              <p className="font-semibold">{order.productName}</p>
                              <p className="text-xs text-muted-foreground">{order.productId}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-xs">{order.source === "auction" ? "مزاد" : "شراء مباشر"}</td>
                        <td className="p-4 font-bold tabular-nums">{order.price.toLocaleString()} د.ع</td>
                        <td className="p-4">{order.customer.name}</td>
                        <td className="p-4" dir="ltr">{order.customer.phone}</td>
                        <td className="p-4">{order.customer.province}</td>
                        <td className="p-4 text-xs text-muted-foreground">{new Date(order.purchasedAt).toLocaleString("ar-IQ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
