import { useEffect } from 'react';

const REVEAL_TARGETS = 'main section, main article, main [data-scroll-reveal]';
const REVEAL_DURATION_MS = 480;
const CARD_STAGGER_MS = 45;
const MAX_CARD_STAGGER_MS = 180;

export function ScrollRevealSystem() {
  useEffect(() => {
    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    const root = document.documentElement;
    const pendingTimers = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const target = entry.target;
          target.classList.add('ks-scroll-visible');
          const delay = Number.parseFloat(
            target.style.getPropertyValue('--ks-scroll-delay')
          ) || 0;
          const timer = window.setTimeout(() => {
            target.classList.remove('ks-scroll-reveal', 'ks-scroll-visible');
            target.style.removeProperty('--ks-scroll-delay');
            pendingTimers.delete(timer);
          }, REVEAL_DURATION_MS + delay + 40);

          pendingTimers.add(timer);
          observer.unobserve(target);
        });
      },
      { rootMargin: '0px 0px -5% 0px', threshold: 0.08 }
    );

    const observeTarget = (element) => {
      if (
        element.classList.contains('ks-scroll-reveal') ||
        element.closest('[data-scroll-reveal-managed], [data-scroll-reveal-disabled]') ||
        (element.tagName === 'SECTION' &&
          (element.parentElement.closest('section') || element.querySelector('article')))
      ) {
        return;
      }

      element.classList.add('ks-scroll-reveal');
      const grid = element.closest('.grid');
      if (grid) {
        const children = Array.from(grid.children);
        const card = children.find((child) => child === element || child.contains(element));
        const index = card ? children.indexOf(card) : -1;
        if (index >= 0) {
          element.style.setProperty(
            '--ks-scroll-delay',
            `${Math.min(index * CARD_STAGGER_MS, MAX_CARD_STAGGER_MS)}ms`
          );
        }
      }
      observer.observe(element);
    };

    const observeTree = (node) => {
      if (!(node instanceof Element)) return;
      if (node.matches(REVEAL_TARGETS)) observeTarget(node);
      node.querySelectorAll(REVEAL_TARGETS).forEach(observeTarget);
    };

    observeTree(document.body);
    root.classList.add('ks-scroll-motion-ready');

    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach(observeTree);
      });
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
      pendingTimers.forEach(window.clearTimeout);
      root.classList.remove('ks-scroll-motion-ready');
      document.querySelectorAll('.ks-scroll-reveal').forEach((element) => {
        element.classList.remove('ks-scroll-reveal', 'ks-scroll-visible');
        element.style.removeProperty('--ks-scroll-delay');
      });
    };
  }, []);

  return null;
}
