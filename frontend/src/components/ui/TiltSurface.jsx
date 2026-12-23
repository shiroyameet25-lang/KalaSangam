import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { cn } from '../../utils/cn';

/**
 * Lightweight, tactile 3D tilt surface with subtle pointer-tracked light sheen.
 * Respects calm motion — caps rotation so cards feel physical and premium, never flashy.
 */
export function TiltSurface({ children, className, maxTilt = 5, sheen = true }) {
  const ref = useRef(null);
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);

  const springConfig = { stiffness: 200, damping: 24, mass: 0.6 };
  const rotateY = useSpring(useTransform(pointerX, [0, 1], [-maxTilt, maxTilt]), springConfig);
  const rotateX = useSpring(useTransform(pointerY, [0, 1], [maxTilt, -maxTilt]), springConfig);

  const glowX = useSpring(useTransform(pointerX, [0, 1], [0, 100]), springConfig);
  const glowY = useSpring(useTransform(pointerY, [0, 1], [0, 100]), springConfig);
  const sheenBg = useMotionTemplate`radial-gradient(420px circle at ${glowX}% ${glowY}%, rgba(255, 250, 240, 0.28), transparent 65%)`;

  const handleMove = (event) => {
    const el = ref.current;
    if (!el || event.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width);
    pointerY.set((event.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  return (
    <div className={cn('perspective-stage', className)}>
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative h-full w-full will-change-transform"
      >
        {children}
        {sheen && (
          <motion.div
            aria-hidden="true"
            style={{ background: sheenBg }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
          />
        )}
      </motion.div>
    </div>
  );
}
