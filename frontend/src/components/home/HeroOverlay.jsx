/**
 * Refined sibling atmospheric overlays keeping the red/orange handloom colors
 * vivid on the right, headline crisp on the left, top seamlessly blended behind
 * the editorial brand strip & navbar, and bottom dissolving smoothly through
 * warm neutral tones straight into #FAF7F2 with zero straight cutoff edge.
 */
export function HeroOverlay() {
  const verticalFeather =
    'linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.9) 14%, #000000 54%, rgba(0, 0, 0, 0.48) 76%, rgba(0, 0, 0, 0) 100%)';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2]">
      {/* Subtle left-to-right readability scrim (desktop) — preserves vibrant handloom fabric on right */}
      <div
        className="hidden h-full w-full lg:block"
        style={{
          background:
            'linear-gradient(96deg, rgba(18, 12, 9, 0.74) 0%, rgba(20, 14, 10, 0.48) 30%, rgba(20, 14, 10, 0.16) 54%, rgba(20, 14, 10, 0.02) 76%, rgba(20, 14, 10, 0.04) 100%)',
          WebkitMaskImage: verticalFeather,
          maskImage: verticalFeather,
        }}
      />

      {/* Balanced soft scrim (tablet & mobile) */}
      <div
        className="h-full w-full lg:hidden"
        style={{
          background:
            'linear-gradient(to bottom, rgba(18, 12, 9, 0.52) 0%, rgba(20, 14, 10, 0.40) 48%, rgba(20, 14, 10, 0.20) 76%, rgba(20, 14, 10, 0) 100%)',
          WebkitMaskImage: verticalFeather,
          maskImage: verticalFeather,
        }}
      />

      {/* Warm espresso top atmosphere seamlessly housing navbar + editorial brand strip */}
      <div
        className="absolute inset-x-0 top-0 h-56 sm:h-64"
        style={{
          background:
            'linear-gradient(to bottom, rgba(20, 15, 11, 0.96) 0%, rgba(20, 15, 11, 0.86) 36%, rgba(20, 15, 11, 0.48) 68%, rgba(20, 15, 11, 0) 100%)',
        }}
      />

      {/* Long dark-to-warm-to-ivory bottom dissolve overlapping into the next content area */}
      <div
        className="absolute inset-x-0 -bottom-[2px] h-[250px] sm:h-[300px] lg:h-[350px]"
        style={{
          background:
            'linear-gradient(to bottom, rgba(250, 247, 242, 0) 0%, rgba(226, 213, 196, 0.08) 18%, rgba(232, 221, 206, 0.22) 34%, rgba(239, 231, 220, 0.42) 50%, rgba(244, 238, 230, 0.64) 66%, rgba(248, 244, 237, 0.84) 80%, rgba(250, 247, 242, 0.96) 92%, #FAF7F2 100%)',
        }}
      />
    </div>
  );
}
