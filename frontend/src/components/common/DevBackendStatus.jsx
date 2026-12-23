import { useEffect, useState } from 'react';
import { checkBackendHealth } from '../../services/api';

/**
 * Subtle development-only backend health status indicator.
 * Renders nothing in production builds and never displays technical host URLs.
 */
export function DevBackendStatus() {
  const [state, setState] = useState('checking'); // 'checking' | 'connected' | 'offline'

  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    let active = true;

    checkBackendHealth()
      .then((res) => {
        if (!active) return;
        setState(res?.success ? 'connected' : 'offline');
      })
      .catch(() => {
        if (!active) return;
        setState('offline');
      });

    return () => {
      active = false;
    };
  }, []);

  if (!import.meta.env.DEV || state === 'checking') return null;

  const connected = state === 'connected';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-3 left-3 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#E2D8C7] bg-[#FAF7F2]/92 px-3 py-1 text-[11px] font-medium text-[#52493F] shadow-sm backdrop-blur-sm pointer-events-none select-none"
    >
      <span
        className={`h-2 w-2 rounded-full ${
          connected ? 'bg-[#1F3B34]' : 'bg-[#B8502C]'
        }`}
        aria-hidden="true"
      />
      <span>
        {connected ? 'Connected to KalaSangam backend' : 'Backend unavailable'}
      </span>
    </div>
  );
}
