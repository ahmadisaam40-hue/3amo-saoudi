import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Gavel } from "lucide-react";
import { toast } from "sonner";
import BidSection from "@/components/BidSection";
import { useCustomerAuth } from "@/hooks/use-customer-auth";
import { addPurchaseToCart } from "@/lib/customer-cart-store";
import {
  getLotEndTime,
  moveLotToQueueTail,
  readAuctionLots,
  type AuctionLot,
} from "@/lib/auction-store";

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("ar-IQ", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const AuctionsPage = () => {
  const location = useLocation();
  const { isAuthenticated, user } = useCustomerAuth();
  const [lots, setLots] = useState<AuctionLot[]>([]);
  const [tick, setTick] = useState(Date.now());

  useEffect(() => {
    setLots(readAuctionLots());
    const timer = window.setInterval(() => {
      setTick(Date.now());
      setLots(readAuctionLots());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const ordered = useMemo(
    () =>
      [...lots]
        .filter((lot) => lot.status !== "sold")
        .sort((a, b) => new Date(a.auctionStartTime).getTime() - new Date(b.auctionStartTime).getTime()),
    [lots]
  );

  const activeLot = useMemo(() => {
    const now = tick;
    return ordered.find((lot) => {
      const start = new Date(lot.auctionStartTime).getTime();
      const end = getLotEndTime(lot).getTime();
      return now >= start && now < end;
    });
  }, [ordered, tick]);

  useEffect(() => {
    if (!activeLot) {
      return;
    }

    const end = getLotEndTime(activeLot).getTime();
    if (tick >= end) {
      moveLotToQueueTail(activeLot.id);
      setLots(readAuctionLots());
      toast.info(`انتهى وقت المزاد للمنتج ${activeLot.id} وتم إعادته لآخر الطابور`);
    }
  }, [activeLot, tick]);

  const upcoming = ordered.filter((lot) => lot.id !== activeLot?.id);
  const nextStart = upcoming[0]?.auctionStartTime;

  return (
    <div className="min-h-screen py-8">
      <div className="container-app">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="section-title">المزاد</h1>
            <p className="text-muted-foreground mt-2 text-sm">
              كل منتج له موعد مزاد، وعند انتهاء الوقت بدون بيع يرجع تلقائياً لآخر الطابور.
            </p>
          </div>
          <div className="text-xs text-muted-foreground bg-muted px-3 py-2 rounded-xl">
            {nextStart ? `أقرب موعد: ${formatDateTime(nextStart)}` : "لا توجد مزادات مجدولة"}
          </div>
        </div>

        {activeLot ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border rounded-3xl p-6 mb-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl overflow-hidden bg-muted h-72">
                <img src={activeLot.image} alt={activeLot.name} className="w-full h-full object-cover" />
              </div>

              <div>
                <div className="flex items-center gap-2 text-gold font-bold mb-2">
                  <Gavel size={18} /> جارٍ الآن
                </div>
                <h2 className="text-2xl font-black mb-2">{activeLot.name}</h2>
                <p className="text-muted-foreground text-sm mb-5">الرمز: {activeLot.id}</p>
                <div className="bg-muted/60 rounded-xl p-3 mb-5">
                  <p className="text-xs text-muted-foreground mb-1">وصف السلعة</p>
                  <p className="text-sm leading-relaxed text-foreground/90">{activeLot.description}</p>
                </div>

                <BidSection
                  currentBid={activeLot.currentBid || activeLot.startingBid || activeLot.price}
                  productName={activeLot.name}
                  reservePrice={activeLot.reservePrice}
                  startingBid={activeLot.startingBid || activeLot.price}
                  auctionEndTime={getLotEndTime(activeLot).toISOString()}
                />

                {isAuthenticated ? (
                  <button
                    onClick={async () => {
                      if (!user) {
                        return;
                      }
                      try {
                        await addPurchaseToCart(user, {
                          productId: activeLot.id,
                          productName: activeLot.name,
                          productImage: activeLot.image,
                          price: activeLot.currentBid || activeLot.startingBid || activeLot.price,
                          source: "auction",
                        });
                        toast.success("تمت إضافة سلعة المزاد إلى سلة مشترياتك");
                      } catch {
                        toast.error("تعذر تنفيذ الشراء. تأكد من إعداد Supabase");
                      }
                    }}
                    className="mt-4 w-full btn-primary py-3 text-sm font-bold"
                  >
                    شراء هذه السلعة من المزاد
                  </button>
                ) : (
                  <Link
                    to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
                    className="mt-4 w-full btn-primary py-3 text-sm font-bold inline-flex items-center justify-center"
                  >
                    سجل دخولك للشراء من المزاد
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="bg-card border border-border rounded-2xl p-8 text-center mb-8">
            <p className="font-semibold">لا يوجد مزاد نشط الآن</p>
            <p className="text-sm text-muted-foreground mt-1">سيظهر المنتج تلقائياً عند حلول موعده</p>
          </div>
        )}

        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-border">
            <h3 className="font-bold">طابور المزادات القادمة</h3>
          </div>
          <div className="divide-y divide-border">
            {upcoming.length === 0 && <p className="p-5 text-sm text-muted-foreground">الطابور فارغ حالياً</p>}
            {upcoming.map((lot, index) => (
              <div key={lot.id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={lot.image} alt={lot.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{index + 1}. {lot.name}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{lot.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {lot.id} • {formatDateTime(lot.auctionStartTime)} • إعادة #{lot.auctionCycleCount || 0}
                    </p>
                  </div>
                </div>
                <div className="text-left shrink-0">
                  <p className="font-bold tabular-nums">{(lot.startingBid || lot.price).toLocaleString()} د.ع</p>
                  <p className="text-xs text-muted-foreground">سعر بداية المزاد</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionsPage;
