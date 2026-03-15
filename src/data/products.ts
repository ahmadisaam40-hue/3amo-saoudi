export interface Product {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
  price: number;
  originalPrice?: number;
  currentBid?: number;
  startingBid?: number;
  reservePrice?: number; // hidden from customer — minimum acceptable bid
  auctionEndTime?: string; // ISO date string
  auctionStartTime?: string; // ISO date string for lot start in auctions queue
  auctionDurationMinutes?: number;
  auctionCycleCount?: number;
  isAuction: boolean;
  stock: number;
  status: 'available' | 'sold' | 'pending';
  image: string;
  description: string;
  isMysteryBox?: boolean;
}

const generateId = (cat: string, index: number) =>
  `${cat.slice(0, 2).toUpperCase()}${1000 + index}`;

export const products: Product[] = [
  {
    id: generateId("electronics", 1),
    name: "سماعات سوني WH-1000XM5",
    category: "electronics",
    price: 899,
    originalPrice: 1499,
    currentBid: 950,
    startingBid: 500,
    reservePrice: 800,
    auctionEndTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    isAuction: true,
    stock: 2,
    status: "available",
    image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&q=80",
    description: "سماعات لاسلكية بتقنية إلغاء الضوضاء، حالة ممتازة - مرتجع أمازون"
  },
  {
    id: generateId("electronics", 2),
    name: "آيباد Air الجيل الخامس",
    category: "electronics",
    price: 1650,
    originalPrice: 2499,
    currentBid: 1700,
    startingBid: 1000,
    reservePrice: 1500,
    auctionEndTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    isAuction: true,
    stock: 1,
    status: "available",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80",
    description: "آيباد Air بشاشة 10.9 بوصة، مرتجع أمازون بحالة ممتازة"
  },
  {
    id: generateId("electronics", 3),
    name: "ساعة أبل Series 9",
    category: "electronics",
    price: 1200,
    originalPrice: 1899,
    isAuction: false,
    stock: 3,
    status: "available",
    image: "https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=600&q=80",
    description: "ساعة ذكية مع خاصية تتبع الصحة واللياقة"
  },
  {
    id: generateId("home", 1),
    name: "مكنسة دايسون V15",
    category: "home",
    price: 1400,
    originalPrice: 2200,
    isAuction: false,
    stock: 2,
    status: "available",
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=600&q=80",
    description: "مكنسة كهربائية لاسلكية بتقنية الليزر لكشف الغبار"
  },
  {
    id: generateId("home", 2),
    name: "ماكينة قهوة ديلونجي",
    category: "home",
    price: 750,
    originalPrice: 1200,
    currentBid: 800,
    startingBid: 400,
    reservePrice: 650,
    auctionEndTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    isAuction: true,
    stock: 1,
    status: "available",
    image: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600&q=80",
    description: "ماكينة إسبريسو أوتوماتيكية بالكامل"
  },
  {
    id: generateId("home", 3),
    name: "روبوت مطبخ كينوود",
    category: "home",
    price: 950,
    originalPrice: 1500,
    isAuction: false,
    stock: 4,
    status: "available",
    image: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&q=80",
    description: "روبوت مطبخ متعدد الاستخدامات مع ملحقات كاملة"
  },
  {
    id: generateId("clothes", 1),
    name: "جاكيت نايكي رياضي - رجالي",
    category: "clothes",
    subcategory: "men",
    price: 280,
    originalPrice: 450,
    isAuction: false,
    stock: 5,
    status: "available",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80",
    description: "جاكيت رياضي خفيف مقاوم للماء"
  },
  {
    id: generateId("clothes", 2),
    name: "حقيبة يد مايكل كورس - نسائي",
    category: "clothes",
    subcategory: "women",
    price: 650,
    originalPrice: 1100,
    currentBid: 700,
    startingBid: 300,
    reservePrice: 550,
    auctionEndTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    isAuction: true,
    stock: 1,
    status: "available",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80",
    description: "حقيبة يد فاخرة من الجلد الطبيعي"
  },
  {
    id: generateId("clothes", 3),
    name: "طقم أطفال أديداس",
    category: "clothes",
    subcategory: "kids",
    price: 180,
    originalPrice: 320,
    isAuction: false,
    stock: 8,
    status: "available",
    image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600&q=80",
    description: "طقم رياضي للأطفال مريح وعصري"
  },
  {
    id: "MB001",
    name: "صندوق المفاجآت - إلكترونيات",
    category: "mystery",
    price: 500,
    currentBid: 550,
    startingBid: 300,
    reservePrice: 450,
    auctionEndTime: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    isAuction: true,
    stock: 3,
    status: "available",
    image: "https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=600&q=80",
    description: "صندوق مفاجآت يحتوي على منتجات إلكترونية مرتجعة من أمازون بقيمة تتجاوز 1500 ريال",
    isMysteryBox: true
  },
  {
    id: "MB002",
    name: "صندوق المفاجآت - منوّع",
    category: "mystery",
    price: 350,
    currentBid: 400,
    startingBid: 200,
    reservePrice: 300,
    auctionEndTime: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    isAuction: true,
    stock: 5,
    status: "available",
    image: "https://images.unsplash.com/photo-1549465220-1a8b9238f760?w=600&q=80",
    description: "صندوق مفاجآت منوّع يحتوي على إلكترونيات ومنزليات وملابس بقيمة تتجاوز 1000 ريال",
    isMysteryBox: true
  },
];

export const categories = [
  { id: "electronics", name: "إلكترونيات", icon: "Cpu" },
  { id: "home", name: "المنزل والمطبخ", icon: "Home" },
  { id: "clothes", name: "ملابس", icon: "Shirt", subcategories: [
    { id: "women", name: "نساء" },
    { id: "men", name: "رجال" },
    { id: "kids", name: "أطفال" },
  ]},
  { id: "mystery", name: "صندوق المفاجآت", icon: "Gift" },
];

export const getProductsByCategory = (cat: string) => products.filter(p => p.category === cat);
export const getFeaturedProducts = () => products.filter(p => p.isAuction);
export const getDiscountedProducts = () => products.filter(p => p.originalPrice && p.originalPrice > p.price);
export const getMysteryBoxes = () => products.filter(p => p.isMysteryBox);
export const getProductById = (id: string) => products.find(p => p.id === id);
