import { Link } from 'react-router-dom';
import { ArrowUpRight, Globe, MapPin } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { ProductImage } from '../product/ProductImage';
import { formatINR } from '../../utils/formatters';

export function ProductPreviewCard({ product }) {
  return (
    <Link
      to={`/marketplace/product/${product.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-[#E8E0D4] bg-white shadow-[0_2px_10px_-2px_rgba(30,26,22,0.04),0_16px_40px_-20px_rgba(30,26,22,0.12)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#D7CCB9] hover:shadow-[0_28px_56px_-22px_rgba(30,26,22,0.18)]"
    >
      <div className="relative aspect-[4/4] overflow-hidden bg-[#F2ECE1]">
        <ProductImage
          image={product.images?.length ? product.images : product.image}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div className="absolute left-4 top-4">
          <Badge tone="neutral" className="bg-[#FAF7F2]/92 backdrop-blur-sm text-[#1E1A16] border-[#E8E0D4]">
            {product.badge}
          </Badge>
        </div>
        <div className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1 rounded-full bg-[#1E1A16]/78 px-2.5 py-1 text-[11px] font-medium text-[#FAF7F2] backdrop-blur-sm">
          <Globe className="h-3 w-3 text-[#DFB97E]" aria-hidden="true" />
          <span>{product.language}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#7A6F62]">
          <span className="uppercase tracking-[0.12em] text-[#B8502C]">{product.category}</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" aria-hidden="true" />
            {product.cluster}
          </span>
        </div>

        <h3 className="mt-2 font-display text-xl font-medium leading-snug tracking-[-0.02em] text-[#1E1A16] transition-colors group-hover:text-[#963E1F]">
          {product.title}
        </h3>
        <p className="mt-1 text-sm text-[#52493F]">By {product.artisan}</p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-[#F2ECE1] pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold tracking-[-0.02em] text-[#1E1A16]">
              {formatINR(product.price)}
            </span>
            <span className="text-xs text-[#7A6F62] line-through">
              {formatINR(product.comparePrice)}
            </span>
          </div>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E0D4] bg-[#FAF7F2] text-[#1E1A16] transition-all duration-200 group-hover:border-[#1E1A16] group-hover:bg-[#1E1A16] group-hover:text-white">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
