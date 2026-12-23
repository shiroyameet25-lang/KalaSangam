import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, Compass, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../hooks/useLanguage';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';

export function HeroContent({ onScrollDown }) {
  const prefersReducedMotion = useReducedMotion();
  const { isAuthenticated, isArtisan, openRoleModal } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 sm:px-8">
      <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:-translate-x-8 lg:text-left min-[1400px]:relative min-[1400px]:-left-13">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FAF7F2]/24 bg-[#17120E]/42 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F2DEC0] backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-[#DFB97E]" aria-hidden="true" />
            {t('hero.pill')}
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, delay: 0.08, ease: EDITORIAL_EASE }}
          className="mt-6 font-display text-[38px] font-medium leading-[1.12] tracking-[-0.025em] text-[#FAF7F2] drop-shadow-[0_6px_24px_rgba(0,0,0,0.38)] sm:text-[52px] lg:text-[58px]"
        >
          {t('hero.titleTop')}{' '}
          <span className="block italic text-[#F1D5AC]">{t('hero.titleItalic')}</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.18, ease: EDITORIAL_EASE }}
          className="mx-auto mt-5 max-w-xl text-[16px] leading-[1.72] text-[#FAF7F2]/88 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] sm:text-[17.5px] lg:mx-0"
        >
          {t('hero.subtitle')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease: EDITORIAL_EASE }}
          className="mt-8 flex flex-col items-center gap-3.5 sm:flex-row sm:justify-center lg:justify-start"
        >
          {isAuthenticated ? (
            <Button
              to={isArtisan ? '/dashboard' : '/marketplace'}
              variant="primary"
              size="lg"
              rightIcon={ArrowRight}
              className="w-full shadow-[0_14px_34px_-10px_rgba(184,80,44,0.65)] sm:w-auto"
            >
              {isArtisan ? t('hero.ctaDashboard') : t('hero.ctaBuyerHome')}
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="lg"
              rightIcon={ArrowRight}
              onClick={openRoleModal}
              className="w-full shadow-[0_14px_34px_-10px_rgba(184,80,44,0.65)] sm:w-auto"
            >
              {t('hero.ctaPrimary')}
            </Button>
          )}
          <Button
            to="/marketplace"
            variant="ghost-light"
            size="lg"
            leftIcon={Compass}
            className="w-full border-[#FAF7F2]/36 bg-[#17120E]/32 backdrop-blur-sm hover:bg-[#FAF7F2]/16 sm:w-auto"
          >
            {t('hero.ctaSecondary')}
          </Button>
        </motion.div>

        {!isAuthenticated && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.36, ease: EDITORIAL_EASE }}
            className="mt-5 text-[13px] text-[#FAF7F2]/80"
          >
            {t('hero.alreadyAccount')}{' '}
            <button
              type="button"
              onClick={openRoleModal}
              className="font-semibold text-[#F6E3C6] underline decoration-[#DFB97E]/60 underline-offset-4 transition hover:text-white cursor-pointer"
            >
              {t('nav.login')}
            </button>
          </motion.p>
        )}

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.42, ease: EDITORIAL_EASE }}
          className="mt-4 text-xs font-medium tracking-[0.03em] text-[#FAF7F2]/72 sm:text-[13px]"
        >
          {t('hero.languagesLine')}
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        className="mt-8 flex justify-center lg:mt-11"
      >
        <button
          type="button"
          onClick={onScrollDown}
          aria-label={t('hero.scroll')}
          className="group flex flex-col items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#FAF7F2]/88 drop-shadow-[0_2px_8px_rgba(18,13,9,0.5)] transition hover:text-white cursor-pointer"
        >
          <span>{t('hero.scroll')}</span>
          <motion.span
            animate={prefersReducedMotion ? undefined : { y: [0, 5, 0] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#FAF7F2]/35 bg-[#17120E]/34 backdrop-blur-sm transition group-hover:border-[#FAF7F2]/70"
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.span>
        </button>
      </motion.div>
    </div>
  );
}
