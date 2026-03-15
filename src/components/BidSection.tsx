import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Gavel, TrendingUp, Clock, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

interface BidSectionProps {
  currentBid: number;
  productName: string;
  reservePrice?: number;
  auctionEndTime?: string;
  startingBid?: number;
}

const BID_INCREMENTS = [1000, 5000, 10000, 25000];

const formatTimeLeft = (endTime: string) => {
  const diff = new Date(endTime).getTime() - Date.now();
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds };
};

const BidSection = ({ currentBid, productName, reservePrice, auctionEndTime, startingBid }: BidSectionProps) => {
  const [highestBid, setHighestBid] = useState(currentBid);
  const [customBid, setCustomBid] = useState("");
  const [timeLeft, setTimeLeft] = useState(auctionEndTime ? formatTimeLeft(auctionEndTime) : null);
  const [isEnded, setIsEnded] = useState(false);

  useEffect(() => {
    if (!auctionEndTime) return;
    const interval = setInterval(() => {
      const tl = formatTimeLeft(auctionEndTime);
      if (!tl) {
        setIsEnded(true);
        clearInterval(interval);
      }
      setTimeLeft(tl);
    }, 1000);
    return () => clearInterval(interval);
  }, [auctionEndTime]);

  const placeBid = (amount: number) => {
    if (isEnded) {
      toast.error("انتهى وقت المزاد");
      return;
    }
    if (amount <= highestBid) {
      toast.error("يجب أن تكون مزايدتك أعلى من المزايدة الحالية");
      return;
    }
    // Reserve price check — hidden from user, just rejects low bids
    if (reservePrice && amount < reservePrice) {
      toast.error("مزايدتك أقل من الحد الأدنى المطلوب. يرجى زيادة المبلغ.");
      return;
    }
    setHighestBid(amount);
    setCustomBid("");
    toast.success(`تم تقديم مزايدتك بنجاح: ${amount.toLocaleString()} دينار`);
  };

  const handleIncrementBid = (increment: number) => {
    placeBid(highestBid + increment);
  };

  const handleCustomBid = () => {
    const amount = Number(customBid);
    if (!amount || amount <= 0) {
      toast.error("يرجى إدخال مبلغ صحيح");
      return;
    }
    placeBid(amount);
  };

  return (
    <div className="bg-card rounded-2xl p-6 border border-border space-y-5">
      <div className="flex items-center gap-2">
        <Gavel size={20} className="text-gold" />
        <h3 className="font-display font-bold text-lg">المزاد المباشر</h3>
      </div>

      {/* Countdown timer */}
      {auctionEndTime && (
        <div className={`rounded-xl p-4 flex items-center gap-3 ${isEnded ? "bg-destructive/10" : "bg-muted"}`}>
          <Clock size={20} className={isEnded ? "text-destructive" : "text-primary"} />
          {isEnded ? (
            <span className="font-bold text-destructive">انتهى المزاد</span>
          ) : timeLeft ? (
            <div className="flex items-center gap-1">
              <span className="text-sm text-muted-foreground ml-2">ينتهي خلال:</span>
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
            </div>
          ) : null}
        </div>
      )}

      {/* Current highest bid */}
      <div className="bg-muted rounded-xl p-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">أعلى مزايدة حالياً</p>
          <motion.p
            key={highestBid}
            initial={{ scale: 1.15 }}
            animate={{ scale: 1 }}
            className="text-2xl font-black text-foreground tabular-nums"
          >
            {highestBid.toLocaleString()} دينار
          </motion.p>
        </div>
        <TrendingUp size={24} className="text-accent" />
      </div>

      {/* Starting bid info */}
      {startingBid && (
        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
          <AlertTriangle size={14} className="text-gold" />
          سعر البدء: <span className="font-bold tabular-nums">{startingBid.toLocaleString()} دينار</span>
        </p>
      )}

      {/* Quick increment buttons */}
      {!isEnded && (
        <>
          <div>
            <p className="text-sm font-semibold text-foreground mb-2">زيادة سريعة:</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {BID_INCREMENTS.map((inc) => (
                <motion.button
                  key={inc}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleIncrementBid(inc)}
                  className="bg-secondary text-secondary-foreground font-bold py-3 px-3 rounded-xl text-sm hover:bg-primary hover:text-primary-foreground transition-all tabular-nums"
                >
                  +{inc.toLocaleString()}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Custom bid */}
          <div>
            <p className="text-sm font-semibold text-foreground mb-2">أو أدخل مبلغ المزايدة:</p>
            <div className="flex gap-3">
              <input
                type="number"
                value={customBid}
                onChange={(e) => setCustomBid(e.target.value)}
                placeholder={`أكثر من ${highestBid.toLocaleString()}`}
                className="flex-1 bg-muted rounded-xl px-4 py-3 text-foreground font-bold tabular-nums outline-none focus:ring-2 focus:ring-primary transition-all"
                dir="ltr"
              />
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleCustomBid}
                className="btn-primary flex items-center gap-2"
              >
                <Gavel size={18} />
                زايد
              </motion.button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default BidSection;
