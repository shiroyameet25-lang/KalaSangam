import { Sparkles } from 'lucide-react';
import { DashboardLayout } from '../components/dashboard/DashboardLayout';
import { AutoCatalogerWorkspace } from '../components/cataloger/AutoCatalogerWorkspace';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { FadeUp } from '../components/common/MotionPrimitives';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

export function AutoCataloger() {
  useDocumentTitle('AI Auto-Cataloger');
  const { t } = useLanguage();

  return (
    <DashboardLayout title={t('cataloger.title')} subtitle={t('cataloger.subtitle')}>
      <div className="space-y-6 pb-10">
        <FadeUp>
          <Breadcrumb
            items={[
              { label: t('nav.dashboard'), to: '/dashboard' },
              { label: t('cataloger.title') },
            ]}
            backTo="/dashboard"
            backLabel={t('common.backToDashboard')}
          />
        </FadeUp>

        <FadeUp delay={0.03} className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1F3B34]">
            <Sparkles className="h-3.5 w-3.5 text-[#B8502C]" aria-hidden="true" />
            Meaning-Preserving Auto-Cataloger
          </p>
          <h2 className="font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[36px]">
            {t('cataloger.title')}
          </h2>
          <p className="max-w-3xl text-xs leading-relaxed text-[#52493F]">
            Speech → Raw transcript → Structured facts → English &amp; Hindi descriptions. Unknown fields stay empty and are never invented.
          </p>
        </FadeUp>

        <AutoCatalogerWorkspace />
      </div>
    </DashboardLayout>
  );
}
