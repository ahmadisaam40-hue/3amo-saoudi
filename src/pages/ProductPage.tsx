import { useEffect, useMemo, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Package, ShieldCheck, Clock3, Gavel } from "lucide-react";
import { toast } from "sonner";
import { getProductById } from "@/data/products";
import { useCustomerAuth } from "@/hooks/use-customer-auth";
import { addPurchaseToCart } from "@/lib/customer-cart-store";

const formatTimeLeft = (target: string) => {
  const diff = new Date(target).getTime() - Date.now();
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds };
};

const ProductPage = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { isAuthenticated, user } = useCustomerAuth();
  const [showPurchasedPopup, setShowPurchasedPopup] = useState(false);
  const product = getProductById(id || "");

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground text-lg">المنتج غير موجود</p>
      </div>
    );
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number } | null>(null);
  const auctionTargetTime = useMemo(
    () => (product.auctionStartTime || product.auctionEndTime ? product.auctionStartTime || product.auctionEndTime : undefined),
    [product.auctionStartTime, product.auctionEndTime]
  );

  useEffect(() => {
    if (!product.isAuction || !auctionTargetTime) {
      return;
    }

    setTimeLeft(formatTimeLeft(auctionTargetTime));
    const timer = window.setInterval(() => {
      setTimeLeft(formatTimeLeft(auctionTargetTime));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [product.isAuction, auctionTargetTime]);

  return (
    <div className="min-h-screen py-8">
      <div className="container-app">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-foreground transition-colors">الرئيسية</Link>
          <ArrowRight size={14} />
          <Link to="/categories" className="hover:text-foreground transition-colors">التصنيفات</Link>
          <ArrowRight size={14} />
          <span className="text-foreground font-semibold">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="aspect-square rounded-3xl overflow-hidden bg-muted"
          >
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-6"
          >
            <div>
              <span className="text-xs font-bold tracking-widest text-primary">{product.id}</span>
              <h1 className="text-3xl font-display font-bold text-foreground mt-1">{product.name}</h1>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-foreground tabular-nums">{product.price.toLocaleString()} د.ع</span>
              {product.originalPrice && (
                <>
                  <span className="text-lg text-muted-foreground line-through tabular-nums">{product.originalPrice.toLocaleString()} د.ع</span>
                  <span className="bg-destructive/10 text-destructive text-sm font-bold px-2.5 py-0.5 rounded-full">
                    وفّر {discount}%
                  </span>
                </>
              )}
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2">
              {product.stock > 0 ? (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse-dot" />
                  <span className="text-sm font-semibold text-accent">
                    متوفر - باقي {product.stock}
                  </span>
                </>
              ) : (
                <span className="text-sm font-semibold text-muted-foreground">
                  بيعت لصاحب نصيبها
                </span>
              )}
            </div>

            {/* Description */}
            <div className="bg-muted rounded-2xl p-5">
              <h3 className="font-display font-bold mb-2">الوصف</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
            </div>

            {/* Trust */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <ShieldCheck size={16} className="text-accent" />
                <span>مرتجع أمازون أصلي</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Package size={16} className="text-primary" />
                <span>شحن سريع</span>
              </div>
            </div>

            {/* Buy now CTA */}
            {isAuthenticated ? (
              <button
                onClick={async () => {
                  if (!user) {
                    return;
                  }
                  try {
                    await addPurchaseToCart(user, {
                      productId: product.id,
                      productName: product.name,
                      productImage: product.image,
                      price: product.currentBid || product.price,
                      source: "direct",
                    });
                    toast.success("تمت إضافة السلعة إلى سلة مشترياتك");
                    setShowPurchasedPopup(true);
                  } catch {
                    toast.error("تعذر تنفيذ الشراء. تأكد من إعداد Supabase");
                  }
                }}
                className="btn-primary w-full text-lg py-4"
              >
                شراء الآن - {(product.currentBid || product.price).toLocaleString()} د.ع
              </button>
            ) : (
              <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
                <p className="text-sm text-muted-foreground">
                  يمكنك التصفح بحرية، لكن إتمام الشراء يتطلب تسجيل الدخول كزبون.
                </p>
                <Link
                  to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
                  className="btn-primary w-full text-lg py-4 inline-flex items-center justify-center"
                >
                  تسجيل الدخول للشراء
                </Link>
                <Link
                  to={`/register?redirect=${encodeURIComponent(location.pathname)}`}
                  className="w-full inline-flex items-center justify-center py-3 rounded-xl bg-secondary text-secondary-foreground font-semibold"
                >
                  إنشاء حساب جديد
                </Link>
              </div>
            )}

            {/* Auction info (bidding only on auctions page) */}
            {product.isAuction && (
              <div className="bg-card rounded-2xl p-5 border border-border space-y-4">
                <div className="flex items-center gap-2 text-gold font-bold">
                  <Gavel size={18} />
                  المزايدة متاحة في صفحة المزاد فقط
                </div>

                {auctionTargetTime ? (
                  <div className="bg-muted rounded-xl p-4">
                    <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                      <Clock3 size={16} />
                      عد تنازلي لموعد مزاد هذه السلعة
                    </p>
                    {timeLeft ? (
                      <div className="flex gap-2" dir="ltr">
                        {timeLeft.days > 0 && (
                          <span className="bg-card border border-border rounded-lg px-2.5 py-1 text-sm font-bold tabular-nums">
                            {timeLeft.days}<span className="text-xs text-muted-foreground mr-0.5">ي</span>
                          </span>
                        )}
                        <span className="bg-card border border-border rounded-lg px-2.5 py-1 text-sm font-bold tabular-nums">
                          {String(timeLeft.hours).padStart(2, "0")}
                          <span className="text-xs text-muted-foreground mr-0.5">س</span>
                        </span>
                        <span className="bg-card border border-border rounded-lg px-2.5 py-1 text-sm font-bold tabular-nums">
                          {String(timeLeft.minutes).padStart(2, "0")}
                          <span className="text-xs text-muted-foreground mr-0.5">د</span>
                        </span>
                        <span className="bg-card border border-border rounded-lg px-2.5 py-1 text-sm font-bold tabular-nums">
                          {String(timeLeft.seconds).padStart(2, "0")}
                          <span className="text-xs text-muted-foreground mr-0.5">ث</span>
                        </span>
                      </div>
                    ) : (
                      <p className="text-sm font-semibold text-primary">تم بدء المزاد، انتقل إلى صفحة المزاد للمزايدة.</p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">سيتم تحديد موعد المزاد من لوحة الأدمن.</p>
                )}

                <Link to="/auctions" className="btn-primary inline-flex items-center gap-2 text-sm py-2.5 px-4">
                  <Gavel size={16} />
                  الذهاب إلى صفحة المزاد
                </Link>
              </div>
            )}
          </motion.div>
        </div>

        {showPurchasedPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowPurchasedPopup(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="bg-card border border-border rounded-3xl p-6 w-full max-w-sm text-center shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
                className="mx-auto mb-4 w-20 h-20 rounded-full bg-accent/15 flex items-center justify-center"
              >
                <svg viewBox="0 0 64 64" className="w-12 h-12 text-accent" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
                  <motion.path
                    d="M16 34 L27 45 L48 22"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.45, delay: 0.12, ease: "easeOut" }}
                  />
                </svg>
              </motion.div>

              <h3 className="text-2xl font-black mb-2">تم الشراء بنجاح</h3>
              <p className="text-sm text-muted-foreground mb-5">أُضيف المنتج إلى سلة مشترياتك.</p>
              <div className="flex gap-2">
                <button className="btn-primary flex-1 py-2.5" onClick={() => setShowPurchasedPopup(false)}>
                  إغلاق
                </button>
                <Link to="/cart" className="flex-1 py-2.5 rounded-xl bg-secondary text-secondary-foreground font-semibold">
                  عرض السلة
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ProductPage;
