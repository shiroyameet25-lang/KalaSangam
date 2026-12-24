import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Sparkles } from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { ImageStudioWorkspace } from '../components/image-studio/ImageStudioWorkspace';
import { Button } from '../components/ui/Button';
import { FadeUp } from '../components/common/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

export function AIImageStudio() {
  useDocumentTitle('AI Image Studio');
  const { t } = useLanguage();

  return (
    <DashboardLayout
      title={t('aiStudio.title')}
      subtitle={t('aiStudio.subtitle')}
    >
      <div className="space-y-6 pb-24 lg:pb-6">
        <FadeUp className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-[#7A6F62] sm:text-[13px]">
            <Link to="/dashboard" className="transition hover:text-[#1E1A16]">
              {t('nav.dashboard')}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#A79B8A]" aria-hidden="true" />
            <span className="font-semibold text-[#1E1A16]">{t('aiStudio.title')}</span>
          </nav>
          <Button to="/add-product" variant="ghost" size="sm" leftIcon={ArrowLeft}>
            {t('common.backToAddProduct')}
          </Button>
        </FadeUp>

        <FadeUp delay={0.04}>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {t('aiStudio.eyebrow')}
          </p>
          <h2 className="mt-1 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[36px]">
            {t('aiStudio.title')}
          </h2>
        </FadeUp>

        <ImageStudioWorkspace />
      </div>
    </DashboardLayout>
  );
}
