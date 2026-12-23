import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Edit3,
  Heart,
  MessageSquare,
  Settings,
  ShoppingBag,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { ShareButton } from './ShareButton';
import { cn } from '../../utils/cn';

/**
 * Role-aware product actions:
 * - Own product (Artisan A viewing Artisan A's listing): Edit Product + Manage Listing
 * - Other artisan's product / Buyer / Guest: Buy from Artisan + Save + Contact Artisan
 */
export function ProductActions({
  productName,
  isOwnProduct = false,
  saved,
  saveFeedback,
  onToggleSave,
  onContact,
  onBuy,
}) {
  if (isOwnProduct) {
    return (
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#963E1F]">
          <span className="rounded-full border border-[#E9D0C2] bg-[#FCF4F0] px-3 py-1">
            Your Artisan Listing
          </span>
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Button
            to="/add-product"
            variant="primary"
            size="lg"
            leftIcon={Edit3}
            className="flex-1"
          >
            Edit Product
          </Button>
          <Button
            to="/my-products"
            variant="outline"
            size="lg"
            leftIcon={Settings}
            className="flex-1"
          >
            Manage Listing
          </Button>
          <ShareButton productName={productName} className="min-h-[52px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Button
          type="button"
          variant="primary"
          size="lg"
          leftIcon={ShoppingBag}
          onClick={onBuy}
          className="flex-1"
        >
          Buy from Artisan
        </Button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={onToggleSave}
          aria-pressed={saved}
          className={cn(
            'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border px-6 text-[15px] font-medium transition-colors cursor-pointer',
            saved
              ? 'border-[#EBCAB9] bg-[#FCF4F0] text-[#963E1F]'
              : 'border-[#D7CCB9] bg-white text-[#1E1A16] hover:border-[#1E1A16]/40'
          )}
        >
          <Heart
            className={cn('h-[18px] w-[18px] transition-transform', saved && 'fill-[#B8502C] text-[#B8502C] scale-110')}
            aria-hidden="true"
          />
          <span>{saved ? 'Saved' : 'Save'}</span>
        </motion.button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          type="button"
          variant="outline"
          size="md"
          leftIcon={MessageSquare}
          onClick={onContact}
          className="flex-1"
        >
          Contact Artisan
        </Button>
        <ShareButton productName={productName} className="min-h-[44px]" />
      </div>

      <AnimatePresence>
        {saveFeedback && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F3B34]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saveFeedback}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
