import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { AuthShell } from '../components/auth/AuthShell';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { MEDIA } from '../data/dummyData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function ResetPassword() {
  useDocumentTitle('Reset Password');
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    const res = await updatePassword(password);
    setSubmitting(false);
    if (!res?.ok) {
      setError(res?.error || 'Could not update password. Open this page from your reset email link.');
      return;
    }
    setNotice(res.message);
  };

  return (
    <AuthShell
      variant="buyer"
      image={MEDIA.productPottery}
      imageAlt="KalaSangam handmade crafts"
      panelEyebrow="Account Security"
      panelHeadline="Choose a new password"
      panelCopy="Secure your KalaSangam buyer or artisan account."
      panelFooterNote="Powered by Supabase Auth"
    >
      <div className="space-y-6">
        <h1 className="font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16]">
          Update Password
        </h1>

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
            <span className="mb-1.5 block text-xs font-semibold text-[#1E1A16]">New Password</span>
            <div className="flex items-center rounded-2xl border border-[#D7CCB9] bg-white px-4 focus-within:border-[#1F3B34]">
              <Lock className="h-4 w-4 shrink-0 text-[#7A6F62]" aria-hidden="true" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="min-h-[48px] w-full bg-transparent pl-3 text-sm text-[#1E1A16] focus:outline-none"
              />
            </div>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#1E1A16]">Confirm Password</span>
            <div className="flex items-center rounded-2xl border border-[#D7CCB9] bg-white px-4 focus-within:border-[#1F3B34]">
              <Lock className="h-4 w-4 shrink-0 text-[#7A6F62]" aria-hidden="true" />
              <input
                type="password"
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat new password"
                className="min-h-[48px] w-full bg-transparent pl-3 text-sm text-[#1E1A16] focus:outline-none"
              />
            </div>
          </label>
          <Button type="submit" variant="primary" size="lg" rightIcon={ArrowRight} disabled={submitting} className="w-full">
            {submitting ? 'Updating…' : 'Update Password'}
          </Button>
        </form>

        <p className="text-center text-sm text-[#52493F]">
          <Link to="/login" className="font-semibold text-[#1F3B34] hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
