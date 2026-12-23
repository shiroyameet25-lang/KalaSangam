import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock, Mail, MapPin, ShoppingBag, User } from 'lucide-react';
import { AuthShell } from '../components/auth/AuthShell';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { MEDIA } from '../data/dummyData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLanguage } from '../hooks/useLanguage';

export function BuyerSignup() {
  useDocumentTitle('Create Buyer Account');
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { signupAsBuyer } = useAuth();

  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [location, setLocation] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    const res = await signupAsBuyer({
      name,
      email: identifier,
      location,
      password,
    });
    setSubmitting(false);
    if (!res?.ok) {
      setError(res?.error || 'Could not create buyer account.');
      return;
    }
    if (res.needsEmailConfirmation) {
      setNotice(res.message);
      return;
    }
    navigate('/marketplace', { replace: true });
  };

  return (
    <AuthShell
      variant="buyer"
      image={MEDIA.productBrass}
      imageAlt="Curated Indian handmade brassware and craft decor"
      panelEyebrow={t('auth.buyerSignupPanelEyebrow')}
      panelHeadline={t('auth.buyerSignupPanelHeadline')}
      panelCopy={t('auth.buyerSignupPanelCopy')}
      panelFooterNote={t('auth.buyerSignupPanelNote')}
    >
      <div className="space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9DBD3] bg-[#F2F7F4] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1F3B34]">
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            {t('auth.newBuyerBadge')}
          </span>
          <h1 className="mt-4 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[36px]">
            {t('auth.buyerSignupTitle')}
          </h1>
          <p className="mt-2 text-sm text-[#52493F]">
            {t('auth.buyerSignupSub')}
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

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">{t('auth.fullNameLabel')}</span>
            <div className="flex items-center rounded-2xl border border-[#D7CCB9] bg-white px-4 focus-within:border-[#1F3B34]">
              <User className="h-4 w-4 shrink-0 text-[#7A6F62]" aria-hidden="true" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('auth.fullNamePlaceholderBuyer')}
                className="min-h-[46px] w-full bg-transparent pl-3 text-sm text-[#1E1A16] focus:outline-none"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
              {t('auth.mobileEmailLabel')}
            </span>
            <div className="flex items-center rounded-2xl border border-[#D7CCB9] bg-white px-4 focus-within:border-[#1F3B34]">
              <Mail className="h-4 w-4 shrink-0 text-[#7A6F62]" aria-hidden="true" />
              <input
                type="email"
                required
                autoComplete="email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[46px] w-full bg-transparent pl-3 text-sm text-[#1E1A16] focus:outline-none"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">{t('auth.locationLabel')}</span>
            <div className="flex items-center rounded-2xl border border-[#D7CCB9] bg-white px-4 focus-within:border-[#1F3B34]">
              <MapPin className="h-4 w-4 shrink-0 text-[#7A6F62]" aria-hidden="true" />
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={t('auth.locationPlaceholderBuyer')}
                className="min-h-[46px] w-full bg-transparent pl-3 text-sm text-[#1E1A16] focus:outline-none"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">{t('auth.passwordLabel')}</span>
            <div className="flex items-center rounded-2xl border border-[#D7CCB9] bg-white px-4 focus-within:border-[#1F3B34]">
              <Lock className="h-4 w-4 shrink-0 text-[#7A6F62]" aria-hidden="true" />
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="min-h-[46px] w-full bg-transparent pl-3 text-sm text-[#1E1A16] focus:outline-none"
              />
            </div>
          </label>

          <Button
            type="submit"
            variant="secondary"
            size="lg"
            rightIcon={ArrowRight}
            disabled={submitting}
            className="mt-2 w-full bg-[#1F3B34] text-white hover:bg-[#172C26]"
          >
            {submitting ? 'Creating account…' : t('auth.createBuyerBtn')}
          </Button>
        </form>

        <p className="border-t border-[#E8E0D4] pt-4 text-center text-sm text-[#52493F]">
          {t('auth.alreadyBuyer')}{' '}
          <Link to="/login/buyer" className="font-semibold text-[#1F3B34] hover:underline">
            {t('auth.buyerLoginLink')}
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
