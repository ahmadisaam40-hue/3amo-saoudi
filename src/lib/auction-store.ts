import { products, type Product } from "@/data/products";

export interface AuctionLot extends Product {
  auctionStartTime: string;
  auctionDurationMinutes: number;
  auctionCycleCount: number;
}

const STORAGE_KEY = "amo-auction-lots-v1";
const DEFAULT_DURATION_MINUTES = 2;
const QUEUE_GAP_MINUTES = 1;

const getFutureIso = (minutesFromNow: number) =>
  new Date(Date.now() + minutesFromNow * 60 * 1000).toISOString();

const normalizeLot = (product: Product, fallbackMinutesFromNow: number): AuctionLot => ({
  ...product,
  isAuction: true,
  status: product.status === "sold" ? "sold" : "available",
  auctionStartTime: product.auctionStartTime || getFutureIso(fallbackMinutesFromNow),
  auctionDurationMinutes: DEFAULT_DURATION_MINUTES,
  auctionCycleCount: product.auctionCycleCount || 0,
  currentBid: product.currentBid || product.startingBid || product.price,
});

const seedLots = (): AuctionLot[] =>
  products
    .filter((p) => p.isAuction)
    .map((p, index) => normalizeLot(p, (index + 1) * 3));

const byQueueTime = (a: AuctionLot, b: AuctionLot) =>
  new Date(a.auctionStartTime).getTime() - new Date(b.auctionStartTime).getTime();

export const readAuctionLots = (): AuctionLot[] => {
  if (typeof window === "undefined") {
    return seedLots();
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = seedLots();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    const parsed = JSON.parse(raw) as AuctionLot[];
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.map((lot, index) => normalizeLot(lot, (index + 1) * 3)).sort(byQueueTime);
  } catch {
    const initial = seedLots();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
};

export const writeAuctionLots = (lots: AuctionLot[]) => {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lots.sort(byQueueTime)));
};

const getTailStartTime = (lots: AuctionLot[]) => {
  const activeLots = lots.filter((lot) => lot.status !== "sold");
  if (activeLots.length === 0) {
    return getFutureIso(1);
  }

  const lastStart = Math.max(...activeLots.map((lot) => new Date(lot.auctionStartTime).getTime()));
  return new Date(lastStart + QUEUE_GAP_MINUTES * 60 * 1000).toISOString();
};

export const upsertAuctionLot = (product: Product) => {
  if (!product.isAuction) {
    return;
  }

  const lots = readAuctionLots();
  const index = lots.findIndex((lot) => lot.id === product.id);
  const fallbackStart = product.auctionStartTime || getTailStartTime(lots);

  const nextLot = normalizeLot(
    {
      ...product,
      auctionStartTime: fallbackStart,
      auctionDurationMinutes: DEFAULT_DURATION_MINUTES,
      auctionCycleCount: index >= 0 ? lots[index].auctionCycleCount : product.auctionCycleCount,
    },
    1
  );

  if (index >= 0) {
    lots[index] = nextLot;
  } else {
    lots.push(nextLot);
  }

  writeAuctionLots(lots);
};

export const removeAuctionLot = (productId: string) => {
  const lots = readAuctionLots().filter((lot) => lot.id !== productId);
  writeAuctionLots(lots);
};

export const markLotAsSold = (productId: string, soldPrice?: number) => {
  const lots = readAuctionLots();
  const index = lots.findIndex((lot) => lot.id === productId);
  if (index < 0) {
    return;
  }

  lots[index] = {
    ...lots[index],
    status: "sold",
    stock: Math.max(0, lots[index].stock - 1),
    currentBid: soldPrice || lots[index].currentBid || lots[index].startingBid || lots[index].price,
  };

  writeAuctionLots(lots);
};

export const moveLotToQueueTail = (productId: string) => {
  const lots = readAuctionLots();
  const index = lots.findIndex((lot) => lot.id === productId);
  if (index < 0) {
    return;
  }

  const target = lots[index];
  const nextStart = getTailStartTime(lots.filter((lot) => lot.id !== productId));
  lots[index] = {
    ...target,
    status: "available",
    auctionStartTime: nextStart,
    auctionCycleCount: (target.auctionCycleCount || 0) + 1,
    currentBid: target.startingBid || target.price,
  };

  writeAuctionLots(lots);
};

export const getLotEndTime = (lot: AuctionLot) =>
  new Date(new Date(lot.auctionStartTime).getTime() + lot.auctionDurationMinutes * 60 * 1000);
