import { useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { products } from "@/data/products";

const SearchPage = () => {
  const [query, setQuery] = useState("");

  const results = query.length > 1
    ? products.filter(p => p.name.includes(query) || p.id.toLowerCase().includes(query.toLowerCase()) || p.description.includes(query))
    : [];

  return (
    <div className="min-h-screen py-8">
      <div className="container-app">
        <h1 className="section-title mb-6">البحث</h1>
        <div className="relative mb-8">
          <SearchIcon size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن منتج..."
            className="w-full bg-card border border-border rounded-2xl pr-12 pl-4 py-4 text-foreground outline-none focus:ring-2 focus:ring-primary transition-all"
          />
        </div>

        {query.length > 1 && (
          <p className="text-sm text-muted-foreground mb-4">{results.length} نتيجة</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {results.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>

        {query.length > 1 && results.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground">لا توجد نتائج لـ "{query}"</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
