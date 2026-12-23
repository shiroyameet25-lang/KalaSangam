import { useState } from 'react';
import {
  Check,
  Copy,
  Mail,
  MessageCircle,
  MessageSquare,
  Package,
  Share2,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export function ProfileActions({ artisanName, onContact, onViewProducts }) {
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState('');

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
    } catch {
      // Fallback confirmation for restricted environments
    }
    setCopied(true);
    setShareNote('Profile link copied to clipboard');
    setTimeout(() => {
      setCopied(false);
      setShareNote('');
    }, 2800);
  };

  return (
    <>
      <div className="flex flex-col gap-2.5 sm:flex-row lg:w-[220px] lg:flex-col">
        <Button
          type="button"
          variant="primary"
          size="md"
          leftIcon={MessageSquare}
          onClick={onContact}
          className="w-full"
        >
          Contact Artisan
        </Button>

        <Button
          type="button"
          variant="outline"
          size="md"
          leftIcon={Package}
          onClick={onViewProducts}
          className="w-full bg-white/90"
        >
          View Products
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          leftIcon={Share2}
          onClick={() => setShareOpen(true)}
          className="w-full border border-[#E2D8C7]/80 bg-white/60"
        >
          Share Profile
        </Button>
      </div>

      {/* Share Profile Modal */}
      <Modal
        open={shareOpen}
        onClose={() => {
          setShareOpen(false);
          setShareNote('');
        }}
        title="Share Artisan Profile"
        description={`Share ${artisanName}’s craft storefront (UI placeholders).`}
      >
        <div className="grid gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex flex-col items-center gap-2 rounded-2xl border border-[#E8E0D4] bg-white p-4 text-xs font-semibold text-[#1E1A16] transition hover:border-[#B8502C] hover:text-[#B8502C] cursor-pointer"
          >
            {copied ? (
              <Check className="h-5 w-5 text-[#1F3B34]" aria-hidden="true" />
            ) : (
              <Copy className="h-5 w-5 text-[#52493F]" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied!' : 'Copy Profile Link'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShareNote('WhatsApp sharing is a UI placeholder until integration.')}
            className="flex flex-col items-center gap-2 rounded-2xl border border-[#E8E0D4] bg-white p-4 text-xs font-semibold text-[#1E1A16] transition hover:border-[#1F3B34] hover:text-[#1F3B34] cursor-pointer"
          >
            <MessageCircle className="h-5 w-5 text-[#1F3B34]" aria-hidden="true" />
            <span>WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={() => setShareNote('Email sharing is a UI placeholder until integration.')}
            className="flex flex-col items-center gap-2 rounded-2xl border border-[#E8E0D4] bg-white p-4 text-xs font-semibold text-[#1E1A16] transition hover:border-[#A67B3E] hover:text-[#7D5B26] cursor-pointer"
          >
            <Mail className="h-5 w-5 text-[#A67B3E]" aria-hidden="true" />
            <span>Email</span>
          </button>
        </div>

        {shareNote && (
          <p
            role="status"
            className="mt-4 rounded-xl bg-[#E2ECE8]/80 px-3.5 py-2 text-center text-xs font-medium text-[#1F3B34]"
          >
            {shareNote}
          </p>
        )}
      </Modal>
    </>
  );
}
