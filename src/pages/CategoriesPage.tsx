import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Cpu, Home, Shirt, Gift } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { products, categories } from "@/data/products";

const iconMap: Record<string, React.ReactNode> = {
  electronics: <Cpu size={20} />,
  home: <Home size={20} />,
  clothes: <Shirt size={20} />,
  mystery: <Gift size={20} />,
};

const CategoriesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCat = searchParams.get("cat") || "all";

  const filtered = activeCat === "all"
    ? products.filter(p => !p.isMysteryBox)
    : products.filter(p => p.category === activeCat);

  return (
    <div className="min-h-screen py-8">
      <div className="container-app">
        <h1 className="section-title mb-6">التصنيفات</h1>

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setSearchParams({})}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              activeCat === "all" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            الكل
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSearchParams({ cat: cat.id })}
              className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 transition-all ${
                activeCat === cat.id ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {iconMap[cat.id]}
              {cat.name}
            </button>
          ))}
        </div>

        {/* Products grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">لا توجد منتجات في هذا التصنيف حالياً</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoriesPage;
