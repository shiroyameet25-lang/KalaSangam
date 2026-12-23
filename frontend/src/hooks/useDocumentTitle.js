import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} — KalaSangam` : 'KalaSangam — AI-Driven Market Linkage for Artisans';
    return () => {
      document.title = previous;
    };
  }, [title]);
}
