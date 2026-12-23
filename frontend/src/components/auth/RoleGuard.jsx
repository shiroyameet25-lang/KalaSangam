import { ArrowLeft, ArrowRight, Hand, ShieldAlert, ShoppingBag } from 'lucide-react';
import { Layout } from '../layout/Layout';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import { FadeUp } from '../common/MotionPrimitives';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Polished role-aware access screen shown when a user visits a restricted
 * Artisan-only or Buyer-only route with the wrong role or while signed out.
 */
function RoleAccessScreen({ requiredRole }) {
  const { t } = useLanguage();
  const { isAuthenticated, role, user } = useAuth();
  const wantsArtisan = requiredRole === 'artisan';
  useDocumentTitle(wantsArtisan ? 'Artisan Workspace Access' : 'Buyer Account Access');

  const Icon = wantsArtisan ? Hand : ShoppingBag;

  return (
    <Layout>
      <section className="flex min-h-[70vh] items-center justify-center px-5 py-16 sm:px-8">
        <FadeUp className="w-full max-w-xl rounded-[28px] border border-[#E6DDD0] bg-white p-8 text-center shadow-[0_24px_60px_-28px_rgba(30,26,22,0.16)] sm:p-11">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
              wantsArtisan
                ? 'bg-[#F7E6DE] text-[#B8502C]'
                : 'bg-[#E2ECE8] text-[#1F3B34]'
            }`}
          >
            {isAuthenticated ? (
              <ShieldAlert className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Icon className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
            )}
          </div>

          <p
            className={`mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] ${
              wantsArtisan ? 'text-[#963E1F]' : 'text-[#1F3B34]'
            }`}
          >
            {wantsArtisan ? t('states.artisanOnlyLabel') : t('states.buyerOnlyLabel')}
          </p>

          <h1 className="mt-2 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[34px]">
            {isAuthenticated
              ? t('states.signedInWrongRole', {
                  role: role === 'artisan' ? t('auth.roleArtisanLabel') : t('auth.roleBuyerLabel'),
                })
              : wantsArtisan
              ? t('states.accessArtisanOnly')
              : t('states.accessBuyerOnly')}
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#52493F] sm:text-[15px]">
            {isAuthenticated
              ? t('states.wrongRoleDesc', {
                  name: user?.shortName || '',
                  area: wantsArtisan ? t('states.artisanArea') : t('states.buyerArea'),
                })
              : wantsArtisan
              ? t('states.signInArtisanDesc')
              : t('states.signInBuyerDesc')}
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              to={wantsArtisan ? '/login/artisan' : '/login/buyer'}
              variant="primary"
              size="md"
              rightIcon={ArrowRight}
              className="w-full sm:w-auto"
            >
              {wantsArtisan ? t('landing.finalArtisanTitle') : t('landing.finalBuyerTitle')}
            </Button>

            {isAuthenticated ? (
              <Button
                to={role === 'artisan' ? '/dashboard' : '/marketplace'}
                variant="outline"
                size="md"
                className="w-full sm:w-auto"
              >
                {role === 'artisan' ? t('hero.ctaDashboard') : t('hero.ctaBuyerHome')}
              </Button>
            ) : (
              <Button
                to="/"
                variant="outline"
                size="md"
                leftIcon={ArrowLeft}
                className="w-full sm:w-auto"
              >
                {t('common.backToHome')}
              </Button>
            )}
          </div>

          <p className="mt-6 text-[11px] text-[#7A6F62]">
            {t('states.demoProtectionNote')}
          </p>
        </FadeUp>
      </section>
    </Layout>
  );
}

import { PageSkeleton } from '../common/PageSkeleton';

export function RoleGuard({ role: requiredRole, children }) {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return <PageSkeleton />;
  }

  if (!isAuthenticated || role !== requiredRole) {
    return <RoleAccessScreen requiredRole={requiredRole} />;
  }

  return children;
}
