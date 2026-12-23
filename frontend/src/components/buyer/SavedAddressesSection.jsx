import { useState } from 'react';
import { Edit3, MapPin, Plus, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

const EMPTY_ADDRESS = {
  label: 'Home',
  name: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
  phone: '+91 XXXXX XXXXX',
};

export function SavedAddressesSection({
  addresses = [],
  onAdd,
  onUpdate,
  onRemove,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(EMPTY_ADDRESS);

  const openCreate = () => {
    setEditingId(null);
    setDraft(EMPTY_ADDRESS);
    setModalOpen(true);
  };

  const openEdit = (addr) => {
    setEditingId(addr.id);
    setDraft(addr);
    setModalOpen(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (editingId) {
      onUpdate?.(editingId, draft);
    } else {
      onAdd?.(draft);
    }
    setModalOpen(false);
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1F3B34]">
            Delivery Details
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]">
            Saved Addresses
          </h2>
        </div>
        <Button type="button" variant="outline" size="sm" leftIcon={Plus} onClick={openCreate}>
          Add New Address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <div className="rounded-[22px] border border-dashed border-[#D7CCB9] bg-white p-8 text-center">
          <p className="text-sm font-medium text-[#52493F]">No saved delivery addresses yet.</p>
          <Button type="button" variant="primary" size="sm" leftIcon={Plus} onClick={openCreate} className="mt-4">
            Add New Address
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <article
              key={addr.id}
              className="flex h-full flex-col rounded-[22px] border border-[#E8E0D4] bg-white p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F7F4] px-3 py-1 text-[11px] font-semibold text-[#1F3B34]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {addr.label}
                </span>
              </div>

              <div className="mt-3.5 flex-1 space-y-1 text-sm text-[#52493F]">
                <p className="font-semibold text-[#1E1A16]">{addr.name}</p>
                {addr.address && <p>{addr.address}</p>}
                <p>
                  {addr.city}
                  {addr.state ? `, ${addr.state}` : ''}
                </p>
                <p>
                  {addr.country || 'India'} · PIN: {addr.pincode || 'XXXXX'}
                </p>
                {addr.phone && <p className="pt-1 text-xs text-[#7A6F62]">{addr.phone}</p>}
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-[#F2ECE1] pt-3">
                <Button type="button" variant="ghost" size="sm" leftIcon={Edit3} onClick={() => openEdit(addr)}>
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  leftIcon={Trash2}
                  onClick={() => onRemove?.(addr.id)}
                  className="text-[#963E1F] hover:bg-[#FCF4F0]"
                >
                  Remove
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Delivery Address' : 'Add New Address'}
        description="Saved locally for demo checkout preview."
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">Label</span>
              <input
                type="text"
                required
                value={draft.label}
                onChange={(e) => setDraft({ ...draft, label: e.target.value })}
                placeholder="Home / Studio"
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#1F3B34] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">Full Name</span>
              <input
                type="text"
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#1F3B34] focus:outline-none"
              />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">Street Address</span>
            <input
              type="text"
              required
              value={draft.address}
              onChange={(e) => setDraft({ ...draft, address: e.target.value })}
              className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#1F3B34] focus:outline-none"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">City</span>
              <input
                type="text"
                required
                value={draft.city}
                onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#1F3B34] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">State</span>
              <input
                type="text"
                required
                value={draft.state}
                onChange={(e) => setDraft({ ...draft, state: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#1F3B34] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">PIN Code</span>
              <input
                type="text"
                value={draft.pincode}
                onChange={(e) => setDraft({ ...draft, pincode: e.target.value })}
                placeholder="400050"
                className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#1F3B34] focus:outline-none"
              />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">Phone</span>
            <input
              type="text"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3 text-sm focus:border-[#1F3B34] focus:outline-none"
            />
          </label>
          <div className="flex gap-2.5 pt-2">
            <Button type="submit" variant="secondary" size="md" className="flex-1 bg-[#1F3B34] text-white">
              Save Address
            </Button>
            <Button type="button" variant="outline" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
