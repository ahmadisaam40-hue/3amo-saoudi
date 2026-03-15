import { motion } from "framer-motion";
import { ShoppingBag, Gavel } from "lucide-react";
import { Link } from "react-router-dom";
import type { Product } from "@/data/products";

interface ProductCardProps {
  product: Product;
  index?: number;
}

const ProductCard = ({ product, index = 0 }: ProductCardProps) => {
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
      whileHover={{ y: -6 }}
      className="product-card group"
    >
      <Link to={`/product/${product.id}`}>
        {/* Discount badge */}
        {discount > 0 && (
          <span className="absolute top-3 left-3 z-10 bg-destructive text-destructive-foreground text-xs font-bold px-2.5 py-1 rounded-full">
            -{discount}%
          </span>
        )}

        {/* Auction badge */}
        {product.isAuction && (
          <span className="absolute top-3 right-3 z-10 bg-gold text-gold-foreground text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
            <Gavel size={12} />
            مزاد
          </span>
        )}

        {/* Image */}
        <div className="aspect-square overflow-hidden rounded-2xl bg-muted">
          <img
            src={product.image}
            alt={product.name}
            className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700"
            loading="lazy"
          />
        </div>

        {/* Info */}
        <div className="mt-4 space-y-2">
          <span className="text-xs font-bold tracking-widest text-primary">{product.id}</span>
          <h3 className="text-base font-bold text-card-foreground line-clamp-2 leading-relaxed">
            {product.name}
          </h3>

          <div className="flex justify-between items-end pt-1">
            <div>
              {product.isAuction && product.currentBid && (
                <p className="text-xs text-muted-foreground">أعلى مزايدة</p>
              )}
              <div className="flex items-baseline gap-2">
                <p className="text-xl font-black text-card-foreground tabular-nums">
                  {(product.isAuction && product.currentBid ? product.currentBid : product.price).toLocaleString()} د.ع
                </p>
                {product.originalPrice && (
                  <p className="text-sm text-muted-foreground line-through tabular-nums">
                    {product.originalPrice.toLocaleString()} د.ع
                  </p>
                )}
              </div>
            </div>
            <div className="bg-primary text-primary-foreground p-2.5 rounded-xl transition-all group-hover:brightness-110">
              <ShoppingBag size={18} />
            </div>
          </div>
        </div>

        {/* Stock indicator */}
        {product.stock <= 3 && product.stock > 0 && (
          <div className="mt-3 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-destructive animate-pulse-dot" />
            <span className="text-xs text-destructive font-semibold">
              باقي {product.stock} فقط!
            </span>
          </div>
        )}
      </Link>
    </motion.div>
  );
};

export default ProductCard;
