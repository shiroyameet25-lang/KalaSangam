import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Hand, Lock, Mail, ShoppingBag } from 'lucide-react';
import { AuthShell } from '../components/auth/AuthShell';
import { GoogleLoginButton } from '../components/auth/GoogleLoginButton';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { MEDIA } from '../data/dummyData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

const BUYER_DISCOVERY_IMAGES = [
  '/images/products/pottery/jaipur-blue-pottery-vase.jpg',
  '/images/products/handloom/kashmiri-sozni-pashmina-shawl.jpg',
  '/images/products/metal/brass-diya-set.jpg',
  '/images/products/paintings/madhubani-tree-of-life.jpg',
  '/images/products/basketry/bamboo-storage-basket.jpg',
];

export function BuyerLogin() {
  useDocumentTitle('Buyer Login');
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { loginAsBuyer, resetPassword } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    const res = await loginAsBuyer({ email: identifier, password, remember });
    setSubmitting(false);
    if (!res?.ok) {
      setError(res?.error || 'Could not sign in. Please check your credentials.');
      return;
    }
    navigate('/marketplace', { replace: true });
  };

  const handleForgot = async () => {
    setError('');
    setNotice('');
    const res = await resetPassword(identifier);
    if (!res?.ok) {
      setError(res?.error || 'Enter your account email first to receive a reset link.');
      return;
    }
    setNotice(res.message);
  };

  return (
    <AuthShell
      variant="buyer"
      image={MEDIA.productPottery}
      imageAlt="Curated handcrafted pottery vessels arranged on a calm linen surface"
      videoSrc="/videos/buyer-discovery.mp4"
      videoPoster={MEDIA.productPottery}
      visualImages={BUYER_DISCOVERY_IMAGES}
      panelEyebrow={t('auth.buyerPanelEyebrow')}
      panelHeadline={t('auth.buyerPanelHeadline')}
      panelCopy={t('auth.buyerPanelCopy')}
      panelFooterNote={t('auth.buyerPanelNote')}
    >
      <div className="space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9DBD3] bg-[#F2F7F4] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1F3B34]">
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            {t('auth.buyerBadge')}
          </span>
          <h1 className="mt-4 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[38px]">
            {t('auth.buyerLoginTitle')}
          </h1>
          <p className="mt-2 text-[15px] text-[#52493F]">
            {t('auth.buyerLoginSub')}
          </p>
        </div>

        {error && (
          <div role="alert" className="rounded-2xl border border-[#F0C7BC] bg-[#FCF1EE] px-4 py-3 text-xs font-medium text-[#963E1F]">
            {error}
          </div>
        )}
        {notice && (
          <div role="status" className="flex items-center gap-2 rounded-2xl border border-[#C5D8D0] bg-[#E2ECE8]/75 px-4 py-3 text-xs font-medium text-[#1F3B34]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#1E1A16]">
              {t('auth.identifierLabel')}
            </span>
            <div className="flex items-center rounded-2xl border border-[#D7CCB9] bg-white px-4 focus-within:border-[#1F3B34] focus-within:ring-2 focus-within:ring-[#1F3B34]/15">
              <Mail className="h-4 w-4 shrink-0 text-[#7A6F62]" aria-hidden="true" />
              <input
                type="email"
                required
                autoComplete="email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[48px] w-full bg-transparent pl-3 text-sm text-[#1E1A16] placeholder:text-[#A39889] focus:outline-none"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#1E1A16]">
              {t('auth.passwordLabel')}
            </span>
            <div className="flex items-center rounded-2xl border border-[#D7CCB9] bg-white px-4 focus-within:border-[#1F3B34] focus-within:ring-2 focus-within:ring-[#1F3B34]/15">
              <Lock className="h-4 w-4 shrink-0 text-[#7A6F62]" aria-hidden="true" />
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('auth.passwordPlaceholder')}
                className="min-h-[48px] w-full bg-transparent pl-3 text-sm text-[#1E1A16] placeholder:text-[#A39889] focus:outline-none"
              />
            </div>
          </label>

          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#52493F]">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded border-[#D7CCB9] accent-[#1F3B34]"
              />
              <span>{t('auth.rememberMe')}</span>
            </label>
            <button
              type="button"
              onClick={handleForgot}
              className="text-[11px] font-semibold text-[#1F3B34] hover:underline cursor-pointer"
            >
              {t('auth.forgotPassword')}
            </button>
          </div>

          <Button
            type="submit"
            variant="secondary"
            size="lg"
            rightIcon={ArrowRight}
            disabled={submitting}
            className="w-full bg-[#1F3B34] text-white hover:bg-[#172C26]"
          >
            {submitting ? 'Signing in…' : t('auth.loginBuyerBtn')}
          </Button>
        </form>

        <div className="space-y-3">
          <div className="flex items-center gap-3 text-[11px] text-[#7A6F62]">
            <span className="h-px flex-1 bg-[#E8E0D4]" />
            <span>or</span>
            <span className="h-px flex-1 bg-[#E8E0D4]" />
          </div>
          <GoogleLoginButton
            role="buyer"
            disabled={submitting}
            onError={(message) => {
              setNotice('');
              setError(message);
            }}
          />
        </div>

        <div className="space-y-4 border-t border-[#E8E0D4] pt-5 text-center text-sm">
          <p className="text-[#52493F]">
            {t('auth.newBuyerPrompt')}{' '}
            <Link
              to="/signup/buyer"
              className="font-semibold text-[#1F3B34] underline-offset-4 hover:underline"
            >
              {t('auth.createBuyerLink')}
            </Link>
          </p>

          <Link
            to="/login/artisan"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E9D0C2] bg-[#FCF4F0] px-4 py-2 text-xs font-semibold text-[#963E1F] transition hover:border-[#B8502C]"
          >
            <Hand className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('auth.switchToArtisan')}</span>
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
