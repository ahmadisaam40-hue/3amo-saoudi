import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Clock3, ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  canDeleteCartItem,
  CART_DELETE_WINDOW_MS,
  clearCustomerCart,
  getCustomerCart,
  removeCustomerCartItem,
} from "@/lib/customer-cart-store";
import { useCustomerAuth } from "@/hooks/use-customer-auth";

const formatRemaining = (purchasedAt: string, now: number) => {
  const end = new Date(purchasedAt).getTime() + CART_DELETE_WINDOW_MS;
  const diff = end - now;
  if (diff <= 0) {
    return "انتهت مهلة الحذف";
  }
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `يمكن الحذف خلال ${hours}س ${minutes}د`;
};

const CartPage = () => {
  const { isAuthenticated, user } = useCustomerAuth();
  const location = useLocation();
  const [tick, setTick] = useState(Date.now());
  const [items, setItems] = useState<Array<Awaited<ReturnType<typeof getCustomerCart>>[number]>>([]);

  const loadCart = async () => {
    if (!user) {
      setItems([]);
      return;
    }
    try {
      const nextItems = await getCustomerCart(user.phone);
      setItems(nextItems);
    } catch {
      toast.error("تعذر تحميل السلة. تأكد من إعداد Supabase");
      setItems([]);
    }
  };

  useEffect(() => {
    if (!user) {
      return;
    }
    void loadCart();
  }, [user]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTick(Date.now());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen py-10 flex items-center justify-center">
        <div className="container-app max-w-lg bg-card border border-border rounded-2xl p-6 text-center">
          <p className="font-bold mb-2">تحتاج تسجيل الدخول لعرض السلة</p>
          <Link
            to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
            className="btn-primary inline-flex items-center justify-center py-3 px-6"
          >
            تسجيل الدخول
          </Link>
        </div>
      </div>
    );
  }

  const total = useMemo(() => items.reduce((sum, item) => sum + item.price, 0), [items]);
  const hasLockedItems = items.some((item) => !canDeleteCartItem(item, tick));
  const handleRemoveItem = async (itemId: string) => {
    await removeCustomerCartItem(user.phone, itemId);
    await loadCart();
    toast.success("تم حذف المادة من السلة");
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container-app">
        <div className="flex items-center justify-between mb-6">
          <h1 className="section-title">سلة مشترياتي</h1>
          <button
            onClick={async () => {
              if (hasLockedItems) {
                toast.error("لا يمكن تفريغ السلة لأن بعض المواد تجاوزت مهلة الحذف 5 ساعات");
                return;
              }
              try {
                await clearCustomerCart(user.phone);
                setItems([]);
              } catch {
                toast.error("تعذر تفريغ السلة. تأكد من إعداد Supabase");
                return;
              }
              toast.success("تم تفريغ السلة");
            }}
            disabled={items.length === 0 || hasLockedItems}
            className="bg-secondary text-secondary-foreground py-2 px-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Trash2 size={16} />
            تفريغ السلة
          </button>
        </div>

        <p className="text-sm text-muted-foreground mb-4">
          يمكن حذف أي مادة أو تفريغ السلة خلال أول 5 ساعات من وقت الشراء فقط.
        </p>

        {items.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-8 text-center">
            <ShoppingCart size={48} className="mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-muted-foreground">لا توجد مشتريات في السلة حالياً</p>
          </div>
        ) : (
          <>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="divide-y divide-border">
                {items.map((item) => {
                  const canDelete = canDeleteCartItem(item, tick);
                  return (
                  <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <img src={item.productImage} alt={item.productName} className="w-14 h-14 rounded-xl object-cover" />
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{item.productName}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {item.productId} • {item.source === "auction" ? "شراء من المزاد" : "شراء مباشر"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(item.purchasedAt).toLocaleString("ar-IQ")}
                        </p>
                        <p className={`text-xs mt-1 flex items-center gap-1 ${canDelete ? "text-primary" : "text-destructive"}`}>
                          <Clock3 size={12} />
                          {formatRemaining(item.purchasedAt, tick)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <p className="font-black tabular-nums">{item.price.toLocaleString()} د.ع</p>
                      <button
                        onClick={async () => {
                          if (!canDelete) {
                            toast.error("انتهت مهلة حذف هذه المادة");
                            return;
                          }
                          try {
                            await handleRemoveItem(item.id);
                          } catch {
                            toast.error("تعذر حذف المادة. تأكد من إعداد Supabase");
                          }
                        }}
                        disabled={!canDelete}
                        className="p-2 rounded-xl bg-secondary text-secondary-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                        title={canDelete ? "حذف المادة" : "انتهت مهلة الحذف"}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );})}
              </div>
            </div>

            <div className="mt-5 bg-muted rounded-2xl p-4 flex items-center justify-between">
              <p className="font-semibold">الإجمالي</p>
              <p className="font-black text-xl tabular-nums">{total.toLocaleString()} د.ع</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CartPage;
