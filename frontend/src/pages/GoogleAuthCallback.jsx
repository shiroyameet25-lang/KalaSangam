import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Hand, ShoppingBag } from 'lucide-react';
import { AuthShell } from '../components/auth/AuthShell';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { MEDIA } from '../data/dummyData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function getOAuthError(location) {
  const search = new URLSearchParams(location.search);
  const hash = new URLSearchParams(location.hash.replace(/^#/, ''));
  const code = search.get('error') || hash.get('error') || '';
  const description =
    search.get('error_description') ||
    hash.get('error_description') ||
    search.get('error_code') ||
    hash.get('error_code') ||
    '';
  if (!code && !description) return '';

  const cancelled =
    code === 'access_denied' ||
    description.toLowerCase().includes('cancel');
  return cancelled
    ? 'Google sign-in was cancelled. You can try again whenever you are ready.'
    : description || 'Google sign-in could not be completed. Please try again.';
}

export function GoogleAuthCallback() {
  useDocumentTitle('Complete Google Sign-In');
  const location = useLocation();
  const navigate = useNavigate();
  const {
    session,
    user,
    loading,
    assignRole,
    getGoogleRoleIntent,
    clearGoogleRoleIntent,
  } = useAuth();
  const oauthError = useMemo(() => getOAuthError(location), [location]);
  const [callbackError, setCallbackError] = useState('');
  const [savingRole, setSavingRole] = useState('');
  const roleIntentHandled = useRef(false);

  const handleRoleSelection = useCallback(async (role) => {
    setCallbackError('');
    setSavingRole(role);
    try {
      const result = await assignRole(role);
      if (!result?.ok) {
        setCallbackError(result?.error || 'Your KalaSangam role could not be saved.');
        return;
      }
      navigate(result.user?.role === 'artisan' ? '/dashboard' : '/buyer', {
        replace: true,
      });
    } catch (error) {
      setCallbackError(error?.message || 'Your KalaSangam role could not be saved.');
    } finally {
      setSavingRole('');
    }
  }, [assignRole, navigate]);

  useEffect(() => {
    if (oauthError) {
      clearGoogleRoleIntent();
      setCallbackError(oauthError);
      return;
    }
    if (loading) return;
    if (!session?.user) {
      clearGoogleRoleIntent();
      setCallbackError('Your Google sign-in session is missing or expired. Please sign in again.');
      return;
    }
    if (roleIntentHandled.current) return;

    if (user?.role === 'buyer') {
      clearGoogleRoleIntent();
      navigate('/buyer', { replace: true });
      return;
    }
    if (user?.role === 'artisan') {
      clearGoogleRoleIntent();
      navigate('/dashboard', { replace: true });
      return;
    }

    const intendedRole = getGoogleRoleIntent();
    if (intendedRole) {
      roleIntentHandled.current = true;
      clearGoogleRoleIntent();
      handleRoleSelection(intendedRole);
    }
  }, [
    clearGoogleRoleIntent,
    getGoogleRoleIntent,
    handleRoleSelection,
    loading,
    navigate,
    oauthError,
    session?.user,
    user?.role,
  ]);

  return (
    <AuthShell
      variant="buyer"
      image={MEDIA.productPottery}
      imageAlt="Handcrafted pottery"
      panelEyebrow="Your KalaSangam account"
      panelHeadline="One account for discovering and sharing handmade craft."
      panelCopy="Choose how you would like to use KalaSangam. Your selection is saved to your existing account profile."
    >
      <div className="space-y-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1F3B34]">
            Google sign-in
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16]">
            {callbackError
              ? 'Sign-in needs attention'
              : user?.role || savingRole
                ? 'Finishing sign-in…'
                : 'How will you use KalaSangam?'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#52493F]">
            {callbackError
              ? callbackError
              : loading
                ? 'Checking your existing KalaSangam account…'
                : user?.role || savingRole
                  ? 'Your account is ready. Taking you to your workspace…'
                  : `Signed in as ${user?.email || session?.user?.email || 'your Google account'}. Choose a role to finish setup.`}
          </p>
        </div>

        {callbackError ? (
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button to="/login/buyer" variant="secondary" size="md" className="w-full">
              Try Google sign-in again
            </Button>
            <Button to="/login" variant="outline" size="md" className="w-full">
              Back to login options
            </Button>
          </div>
        ) : !loading && session?.user && !user?.role && !roleIntentHandled.current ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              loading={savingRole === 'buyer'}
              disabled={Boolean(savingRole)}
              leftIcon={ShoppingBag}
              onClick={() => handleRoleSelection('buyer')}
              className="w-full"
            >
              Buyer
            </Button>
            <Button
              type="button"
              variant="primary"
              size="lg"
              loading={savingRole === 'artisan'}
              disabled={Boolean(savingRole)}
              leftIcon={Hand}
              onClick={() => handleRoleSelection('artisan')}
              className="w-full"
            >
              Artisan
            </Button>
          </div>
        ) : null}

        <p className="text-center text-xs text-[#7A6F62]">
          Already have a KalaSangam role?{' '}
          <Link to="/login" className="font-semibold text-[#1F3B34] hover:underline">
            Return to login
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
