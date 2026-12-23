import { useEffect, useState } from 'react';
import {
  Edit3,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

/**
 * Shared editable Contact Information card for both Artisan & Buyer profiles.
 * Uses masked/demo values by default and persists edits in localStorage.
 */
export function ContactInfoCard({
  contact = {},
  addressLabel = 'Business Address',
  onSave,
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState({});

  useEffect(() => {
    if (editOpen) {
      setDraft({
        phone: contact.phone || '+91 XXXXX XXXXX',
        email: contact.email || 'demo@example.com',
        whatsapp: contact.whatsapp || '+91 XXXXX XXXXX',
        address: contact.address || '',
        city: contact.city || '',
        state: contact.state || '',
        country: contact.country || 'India',
        preferred: contact.preferred || 'WhatsApp',
      });
    }
  }, [editOpen, contact]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave?.(draft);
    setEditOpen(false);
  };

  const locationLine = [contact.address, contact.city, contact.state, contact.country]
    .filter(Boolean)
    .join(', ');

  return (
    <>
      <section className="flex h-full flex-col rounded-[24px] border border-[#E8E0D4] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F2ECE1] pb-4">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#B8502C]">
              Direct Reach (Demo)
            </p>
            <h2 className="mt-0.5 font-display text-2xl font-medium text-[#1E1A16]">
              Contact Information
            </h2>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={Edit3}
            onClick={() => setEditOpen(true)}
          >
            Edit Contact Information
          </Button>
        </div>

        <dl className="mt-5 space-y-3.5 text-sm">
          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#7A6F62]" aria-hidden="true" />
            <div>
              <dt className="text-[11px] font-medium text-[#7A6F62]">Phone</dt>
              <dd className="font-medium text-[#1E1A16]">
                {contact.phone || '+91 XXXXX XXXXX'}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#7A6F62]" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-[11px] font-medium text-[#7A6F62]">Email</dt>
              <dd className="break-all font-medium text-[#1E1A16]">
                {contact.email || 'demo@example.com'}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#1F3B34]" aria-hidden="true" />
            <div>
              <dt className="text-[11px] font-medium text-[#7A6F62]">WhatsApp</dt>
              <dd className="font-medium text-[#1E1A16]">
                {contact.whatsapp || '+91 XXXXX XXXXX'}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B8502C]" aria-hidden="true" />
            <div>
              <dt className="text-[11px] font-medium text-[#7A6F62]">{addressLabel}</dt>
              <dd className="font-medium text-[#1E1A16]">
                {locationLine || 'India'}
              </dd>
            </div>
          </div>
        </dl>

        <div className="mt-auto border-t border-[#F2ECE1] pt-4">
          <p className="text-[11px] text-[#7A6F62]">Preferred Contact</p>
          <span className="mt-1 inline-flex rounded-full bg-[#F2F7F4] px-3 py-1 text-xs font-semibold text-[#1F3B34]">
            {contact.preferred || 'WhatsApp'}
          </span>
        </div>
      </section>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Contact Information"
        description="Demo masked details saved locally in your browser."
        className="max-h-[92vh] overflow-y-auto"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">Phone</span>
              <input
                type="text"
                value={draft.phone || ''}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#B8502C] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">WhatsApp</span>
              <input
                type="text"
                value={draft.whatsapp || ''}
                onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#B8502C] focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">Email</span>
            <input
              type="email"
              value={draft.email || ''}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#B8502C] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">{addressLabel}</span>
            <input
              type="text"
              value={draft.address || ''}
              onChange={(e) => setDraft({ ...draft, address: e.target.value })}
              className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#B8502C] focus:outline-none"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">City</span>
              <input
                type="text"
                value={draft.city || ''}
                onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#B8502C] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">State</span>
              <input
                type="text"
                value={draft.state || ''}
                onChange={(e) => setDraft({ ...draft, state: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#B8502C] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">Country</span>
              <input
                type="text"
                value={draft.country || ''}
                onChange={(e) => setDraft({ ...draft, country: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#B8502C] focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">Preferred Contact Method</span>
            <select
              value={draft.preferred || 'WhatsApp'}
              onChange={(e) => setDraft({ ...draft, preferred: e.target.value })}
              className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#B8502C] focus:outline-none"
            >
              <option value="WhatsApp">WhatsApp</option>
              <option value="Phone">Phone</option>
              <option value="Email">Email</option>
            </select>
          </label>

          <div className="flex gap-2.5 pt-2">
            <Button type="submit" variant="primary" size="md" className="flex-1">
              Save Contact Details
            </Button>
            <Button type="button" variant="outline" size="md" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
