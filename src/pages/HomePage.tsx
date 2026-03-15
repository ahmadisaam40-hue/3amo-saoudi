import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Gift, Zap, Truck, ShieldCheck, Cpu, Home as HomeIcon, Shirt } from "lucide-react";
import gsap from "gsap";
import ProductCard from "@/components/ProductCard";
import { getFeaturedProducts, getDiscountedProducts, getMysteryBoxes, categories } from "@/data/products";

const categoryIcons: Record<string, React.ReactNode> = {
  electronics: <Cpu size={28} />,
  home: <HomeIcon size={28} />,
  clothes: <Shirt size={28} />,
  mystery: <Gift size={28} />,
};

const HomePage = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (heroRef.current) {
      gsap.from(heroRef.current.children, {
        opacity: 0,
        y: 40,
        duration: 0.8,
        stagger: 0.15,
        ease: "power3.out",
      });
    }
    if (featuresRef.current) {
      gsap.from(featuresRef.current.children, {
        opacity: 0,
        y: 20,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.5,
        ease: "power2.out",
      });
    }
  }, []);

  const featured = getFeaturedProducts();
  const discounted = getDiscountedProducts();
  const mysteryBoxes = getMysteryBoxes();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-bl from-primary/10 via-background to-accent/5 py-16 sm:py-24">
        <div className="container-app" ref={heroRef}>
          <span className="inline-block bg-primary/10 text-primary text-sm font-bold px-4 py-1.5 rounded-full mb-4">
            🔥 عروض جديدة يومياً
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-foreground leading-tight max-w-3xl">
            لقطات اليوم، بأسعار زمان.
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-xl leading-relaxed">
            مرتجعات أمازون الأصلية بأسعار لا تُصدق. إلكترونيات، أجهزة منزلية، وملابس ماركات عالمية.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/categories">
              <motion.button whileTap={{ scale: 0.95 }} className="btn-primary text-base py-3.5 px-8 flex items-center gap-2">
                تسوّق الآن
                <ArrowLeft size={18} />
              </motion.button>
            </Link>
            <Link to="/mystery-box">
              <motion.button whileTap={{ scale: 0.95 }} className="bg-gold text-gold-foreground font-semibold py-3.5 px-8 rounded-xl flex items-center gap-2 transition-all hover:brightness-110">
                <Gift size={18} />
                صندوق المفاجآت
              </motion.button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="py-8 border-b border-border">
        <div className="container-app" ref={featuresRef}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: <ShieldCheck size={22} />, text: "منتجات أصلية 100%" },
              { icon: <Truck size={22} />, text: "شحن سريع لكل المدن" },
              { icon: <Zap size={22} />, text: "أسعار لا تُنافس" },
              { icon: <Gift size={22} />, text: "صناديق مفاجآت" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 justify-center py-3">
                <span className="text-primary">{item.icon}</span>
                <span className="text-sm font-semibold text-foreground">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12">
        <div className="container-app">
          <h2 className="section-title mb-8">تصفّح التصنيفات</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link
                  to={`/categories?cat=${cat.id}`}
                  className="flex flex-col items-center gap-3 p-6 bg-card rounded-2xl border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300"
                >
                  <span className="text-primary">{categoryIcons[cat.id]}</span>
                  <span className="font-semibold text-card-foreground">{cat.name}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured / Auction */}
      <section className="py-12 bg-muted/50">
        <div className="container-app">
          <div className="flex items-center justify-between mb-8">
            <h2 className="section-title">🔥 مزادات حيّة</h2>
            <Link to="/auctions" className="text-sm font-semibold text-primary hover:underline">عرض الكل</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.slice(0, 6).map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Discounted */}
      <section className="py-12">
        <div className="container-app">
          <div className="flex items-center justify-between mb-8">
            <h2 className="section-title">💰 عروض مميزة</h2>
            <Link to="/offers" className="text-sm font-semibold text-primary hover:underline">عرض الكل</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {discounted.slice(0, 4).map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Mystery Box */}
      <section className="py-12 bg-gradient-to-br from-gold/10 via-background to-primary/5">
        <div className="container-app text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Gift size={48} className="mx-auto text-gold mb-4" />
            <h2 className="section-title mb-3">صندوق المفاجآت 🎁</h2>
            <p className="text-muted-foreground max-w-lg mx-auto mb-8">
              جرّب حظك! صناديق تحتوي على منتجات أمازون مرتجعة بقيمة أضعاف السعر
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
              {mysteryBoxes.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
            <Link to="/mystery-box">
              <motion.button whileTap={{ scale: 0.95 }} className="mt-8 bg-gold text-gold-foreground font-bold py-3.5 px-8 rounded-full hover:brightness-110 transition-all">
                اكتشف الصناديق
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
