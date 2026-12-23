import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Eye,
  MoreHorizontal,
  Pencil,
  Sparkles,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { CraftVisualPlaceholder } from '../common/CraftVisualPlaceholder';
import { ProductImage } from '../product/ProductImage';
import { formatINR } from '../../utils/formatters';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

const STATUS_TONE = {
  Published: 'forest',
  'High Interest': 'terracotta',
  'Low Stock': 'zari',
  'Out of Stock': 'neutral',
  'Needs Review': 'zari',
  Draft: 'neutral',
  Archived: 'neutral',
  'AI Enhanced': 'terracotta',
};

export function RecentProductCard({ product }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const detailKey = product.slug || product.id;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#E8E0D4] bg-white shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_14px_34px_-22px_rgba(30,26,22,0.12)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#D7CCB9] hover:shadow-[0_22px_46px_-20px_rgba(30,26,22,0.17)]">
      <div className="relative aspect-[4/3.2] overflow-hidden bg-[#F2ECE1]">
        <Link to={`/marketplace/product/${detailKey}`} className="block h-full w-full">
          {product.image ? (
            <ProductImage
              image={product.images?.length ? product.images : product.image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
            />
          ) : (
            <CraftVisualPlaceholder
              categoryId={product.categoryId}
              subcategory={product.subcategory}
              productName={product.name}
              state={product.state}
            />
          )}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3">
          <Badge
            tone={STATUS_TONE[product.status] || 'neutral'}
            className="bg-white/92 backdrop-blur-sm"
          >
            {product.status}
          </Badge>
        </div>

        {/* More / Options button */}
        <div ref={menuRef} className="absolute right-3 top-3">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={`More options for ${product.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E0D4] bg-white/92 text-[#1E1A16] shadow-sm backdrop-blur-sm transition hover:bg-white cursor-pointer"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.97 }}
                transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                className="absolute right-0 mt-2 w-44 rounded-2xl border border-[#E8E0D4] bg-white p-1.5 shadow-[0_20px_48px_-16px_rgba(30,26,22,0.25)] z-20"
              >
                <Link
                  to={`/marketplace/product/${detailKey}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#1E1A16] hover:bg-[#FAF7F2]"
                >
                  <Eye className="h-3.5 w-3.5 text-[#52493F]" />
                  <span>View Listing</span>
                </Link>
                <Link
                  to="/ai-image-studio"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#1E1A16] hover:bg-[#FAF7F2]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#B8502C]" />
                  <span>Enhance Photo</span>
                </Link>
                <Link
                  to={`/add-product?edit=${detailKey}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#1E1A16] hover:bg-[#FAF7F2]"
                >
                  <Pencil className="h-3.5 w-3.5 text-[#1F3B34]" />
                  <span>Edit Details</span>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B8502C]">
          {product.category}
        </p>
        <Link to={`/marketplace/product/${detailKey}`} className="mt-1.5">
          <h3 className="font-display text-[19px] font-medium leading-snug tracking-[-0.015em] text-[#1E1A16] transition-colors group-hover:text-[#963E1F]">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-[#F2ECE1] pt-3.5">
            <span className="text-[17px] font-semibold tracking-[-0.02em] text-[#1E1A16]">
              {formatINR(product.price)}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#7A6F62]">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              Stock: {product.stock ?? 0}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
