import { motion } from "framer-motion";
import { Gift, Sparkles, Package } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { getMysteryBoxes } from "@/data/products";

const MysteryBoxPage = () => {
  const boxes = getMysteryBoxes();

  return (
    <div className="min-h-screen py-8">
      <div className="container-app">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center py-12 sm:py-16"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <Gift size={64} className="mx-auto text-gold mb-6" />
          </motion.div>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground mb-4">
            صندوق المفاجآت 🎁
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            صناديق مليئة بمنتجات أمازون المرتجعة الأصلية. كل صندوق يحتوي على منتجات بقيمة أضعاف السعر.
            جرّب حظك واحصل على صفقة العمر!
          </p>
        </motion.div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          {[
            { icon: <Sparkles size={24} />, title: "منتجات أصلية", desc: "جميع المنتجات مرتجعات أمازون أصلية" },
            { icon: <Package size={24} />, title: "قيمة مضاعفة", desc: "قيمة المحتويات تتجاوز سعر الصندوق" },
            { icon: <Gift size={24} />, title: "مفاجأة حقيقية", desc: "لن تعرف ماذا بالداخل حتى تفتحه" },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="bg-card rounded-2xl p-6 border border-border text-center"
            >
              <span className="text-gold mx-auto mb-3 block">{item.icon}</span>
              <h3 className="font-display font-bold mb-1">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Boxes */}
        <h2 className="section-title mb-8">الصناديق المتاحة</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {boxes.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default MysteryBoxPage;
