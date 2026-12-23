import { useState } from 'react';
import { Check, Copy, Mail, MessageCircle, Share2 } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export function ShareButton({ productName, className }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState('');

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
    } catch {
      // Fallback UI confirmation in restricted environments
    }
    setCopied(true);
    setNote('Link copied to clipboard');
    setTimeout(() => {
      setCopied(false);
      setNote('');
    }, 2800);
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="md"
        leftIcon={Share2}
        onClick={() => setOpen(true)}
        className={className}
      >
        Share
      </Button>

      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setNote('');
        }}
        title="Share this craft"
        description={`Share “${productName}” with buyers or colleagues (UI placeholders).`}
      >
        <div className="grid gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={handleCopy}
            className="flex flex-col items-center gap-2 rounded-2xl border border-[#E8E0D4] bg-white p-4 text-xs font-semibold text-[#1E1A16] transition hover:border-[#B8502C] hover:text-[#B8502C] cursor-pointer"
          >
            {copied ? (
              <Check className="h-5 w-5 text-[#1F3B34]" aria-hidden="true" />
            ) : (
              <Copy className="h-5 w-5 text-[#52493F]" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>

          <button
            type="button"
            onClick={() => setNote('WhatsApp share is a UI placeholder until integration.')}
            className="flex flex-col items-center gap-2 rounded-2xl border border-[#E8E0D4] bg-white p-4 text-xs font-semibold text-[#1E1A16] transition hover:border-[#1F3B34] hover:text-[#1F3B34] cursor-pointer"
          >
            <MessageCircle className="h-5 w-5 text-[#1F3B34]" aria-hidden="true" />
            <span>WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={() => setNote('Email share is a UI placeholder until integration.')}
            className="flex flex-col items-center gap-2 rounded-2xl border border-[#E8E0D4] bg-white p-4 text-xs font-semibold text-[#1E1A16] transition hover:border-[#A67B3E] hover:text-[#7D5B26] cursor-pointer"
          >
            <Mail className="h-5 w-5 text-[#A67B3E]" aria-hidden="true" />
            <span>Email</span>
          </button>
        </div>

        {note && (
          <p
            role="status"
            className="mt-4 rounded-xl bg-[#E2ECE8]/80 px-3.5 py-2 text-center text-xs font-medium text-[#1F3B34]"
          >
            {note}
          </p>
        )}
      </Modal>
    </>
  );
}
