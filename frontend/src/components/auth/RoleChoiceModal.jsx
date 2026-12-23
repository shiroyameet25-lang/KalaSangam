import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Hand,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useLanguage } from '../../hooks/useLanguage';

export function RoleChoiceModal({ open, onClose }) {
  const { t } = useLanguage();

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('roleModal.title')}
      description={t('roleModal.subtitle')}
      className="max-h-[92vh] max-w-[680px] overflow-y-auto"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.22 }}>
            <Link
              to="/login/artisan"
              onClick={onClose}
              className="group flex h-full flex-col rounded-[22px] border border-[#E7D0C2] bg-[#FCF6F2] p-5 shadow-[0_8px_24px_-18px_rgba(184,80,44,0.2)] transition-colors duration-200 hover:border-[#B8502C] hover:bg-[#FCF1EA] sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#B8502C] text-white shadow-[0_8px_20px_-10px_rgba(184,80,44,0.55)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
                  <Hand className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div className="flex items-center gap-1.5 text-[#963E1F]/70">
                  <Store className="h-3.5 w-3.5" aria-hidden="true" />
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              </div>

              <h4 className="mt-5 font-display text-[22px] font-medium leading-snug tracking-[-0.015em] text-[#1E1A16]">
                {t('roleModal.artisanTitle')}
              </h4>
              <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-[#52493F]">
                {t('roleModal.artisanDesc')}
              </p>

              <span className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#963E1F]">
                <span>{t('roleModal.artisanCta')}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          </motion.div>

          <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.22 }}>
            <Link
              to="/login/buyer"
              onClick={onClose}
              className="group flex h-full flex-col rounded-[22px] border border-[#C9DCD3] bg-[#F4F8F6] p-5 shadow-[0_8px_24px_-18px_rgba(31,59,52,0.16)] transition-colors duration-200 hover:border-[#1F3B34] hover:bg-[#ECF3F0] sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1F3B34] text-white shadow-[0_8px_20px_-10px_rgba(31,59,52,0.5)] transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
                  <ShoppingBag className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div className="flex items-center gap-1.5 text-[#1F3B34]/70">
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  <Package className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              </div>

              <h4 className="mt-5 font-display text-[22px] font-medium leading-snug tracking-[-0.015em] text-[#1E1A16]">
                {t('roleModal.buyerTitle')}
              </h4>
              <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-[#52493F]">
                {t('roleModal.buyerDesc')}
              </p>

              <span className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1F3B34]">
                <span>{t('roleModal.buyerCta')}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          </motion.div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-[#E8E0D4] pt-4 text-center text-xs text-[#7A6F62]">
          <span>{t('roleModal.newHere')}</span>
          <Link
            to="/signup/artisan"
            onClick={onClose}
            className="font-semibold text-[#963E1F] underline-offset-4 hover:underline"
          >
            {t('roleModal.createArtisan')}
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            to="/signup/buyer"
            onClick={onClose}
            className="font-semibold text-[#1F3B34] underline-offset-4 hover:underline"
          >
            {t('roleModal.createBuyer')}
          </Link>
        </div>
      </div>
    </Modal>
  );
}
