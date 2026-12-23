import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { FadeUp } from '../components/common/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

/**
 * Premium 404 Page matching KalaSangam's warm editorial design system.
 */
export function NotFound() {
  useDocumentTitle('Page Not Found');
  const { t } = useLanguage();

  return (
    <section className="paper-grain flex min-h-[72vh] items-center justify-center px-5 py-20 sm:px-8">
      <FadeUp className="mx-auto max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-[26px] border border-[#E8E0D4] bg-white shadow-[0_18px_40px_-16px_rgba(30,26,22,0.14)]">
          <span className="font-display text-3xl font-medium tracking-[-0.03em] text-[#B8502C]">
            404
          </span>
        </div>

        <Badge tone="zari" icon={Compass}>
          {t('states.notFoundBadge')}
        </Badge>

        <h1 className="mt-5 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-4xl">
          {t('states.notFoundTitle')}
        </h1>
        <p className="mt-3 text-base leading-[1.7] text-[#52493F]">
          {t('states.notFoundDesc')}
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button to="/dashboard" variant="primary" size="md" leftIcon={ArrowLeft}>
            {t('common.backToDashboard')}
          </Button>
          <Button to="/" variant="outline" size="md">
            {t('states.goToLanding')}
          </Button>
        </div>
      </FadeUp>
    </section>
  );
}
