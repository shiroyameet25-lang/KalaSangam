import { useState } from 'react';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';

export function GoogleLoginButton({ role, onError, disabled = false }) {
  const { signInWithGoogle } = useAuth();
  const [starting, setStarting] = useState(false);

  const handleClick = async () => {
    setStarting(true);
    onError?.('');
    try {
      const result = await signInWithGoogle(role);
      if (!result?.ok) {
        onError?.(result?.error || 'Google sign-in could not be started.');
        setStarting(false);
      }
    } catch (error) {
      onError?.(error?.message || 'Google sign-in could not be started.');
      setStarting(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      disabled={disabled || starting}
      loading={starting}
      onClick={handleClick}
      className="w-full border-[#D7CCB9] bg-white hover:bg-[#FAF7F2]"
    >
      <span className="mr-2 font-bold text-[#4285F4]" aria-hidden="true">G</span>
      Continue with Google
    </Button>
  );
}
