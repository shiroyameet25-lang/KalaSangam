import { Compass, MessageSquare } from 'lucide-react';
import { Button } from '../ui/Button';

export function ContactCard({ artisanName, onContact }) {
  return (
    <section
      aria-labelledby="contact-card-heading"
      className="jaali-pattern relative overflow-hidden rounded-[28px] border border-[#E5D5BE] bg-gradient-to-br from-[#1E1A16] via-[#27211C] to-[#1F3B34] px-6 py-12 text-center text-[#FAF7F2] shadow-[0_26px_60px_-24px_rgba(30,26,22,0.38)] sm:px-10 sm:py-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[#B88B4A]/20 blur-3xl"
      />

      <div className="relative mx-auto max-w-xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DFB97E]">
          Connect Directly
        </p>
        <h2
          id="contact-card-heading"
          className="mt-3 font-display text-3xl font-medium leading-[1.15] tracking-[-0.025em] text-[#FAF7F2] sm:text-[38px]"
        >
          Interested in these products?
        </h2>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-[1.7] text-[#FAF7F2]/75">
          Connect with {artisanName} to discuss products and business opportunities.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            type="button"
            variant="ivory"
            size="lg"
            leftIcon={MessageSquare}
            onClick={onContact}
            className="w-full sm:w-auto"
          >
            Contact Artisan
          </Button>
          <Button
            to="/marketplace"
            variant="ghost-light"
            size="lg"
            leftIcon={Compass}
            className="w-full sm:w-auto"
          >
            Explore Products
          </Button>
        </div>

        <p className="mt-5 text-[11px] text-[#FAF7F2]/50">
          Messaging &amp; order inquiries are UI placeholders ready for backend integration.
        </p>
      </div>
    </section>
  );
}
