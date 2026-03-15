import ProductCard from "@/components/ProductCard";
import { getDiscountedProducts } from "@/data/products";
import { motion } from "framer-motion";
import { Percent } from "lucide-react";

const OffersPage = () => {
  const discounted = getDiscountedProducts();

  return (
    <div className="min-h-screen py-8">
      <div className="container-app">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-8"
        >
          <span className="bg-destructive/10 p-3 rounded-2xl">
            <Percent size={28} className="text-destructive" />
          </span>
          <div>
            <h1 className="section-title">العروض المميزة</h1>
            <p className="text-sm text-muted-foreground">خصومات حصرية على مرتجعات أمازون</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {discounted.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default OffersPage;
