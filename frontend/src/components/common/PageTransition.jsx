import { motion, useReducedMotion } from 'framer-motion';
import { EDITORIAL_EASE } from './MotionPrimitives';

/**
 * Instant, lightweight page entry transition.
 * Never fades pages to opacity 0 or stalls exit — eliminates blank flashes on route change.
 */
export function PageTransition({ children }) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0.94, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
