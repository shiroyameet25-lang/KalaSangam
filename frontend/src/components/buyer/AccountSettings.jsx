import { useState } from 'react';
import {
  Bell,
  ChevronRight,
  Globe,
  HelpCircle,
  LogOut,
  MapPin,
  Shield,
  User,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { FadeUp } from '../common/MotionPrimitives';

const SETTINGS_ITEMS = [
  {
    id: 'personal',
    title: 'Personal Information',
    description: 'Name, email address, and profile display preferences.',
    icon: User,
    note: 'Use the Edit Profile button at the top of this page to update your demo details.',
  },
  {
    id: 'language',
    title: 'Language',
    description: 'Choose your preferred browsing language (English, हिन्दी, ગુજરાતી).',
    icon: Globe,
    note: 'Multilingual storefront translations will sync here in the next phase.',
  },
  {
    id: 'notifications',
    title: 'Notifications',
    description: 'Alerts for artisan updates, order progress, and new launches.',
    icon: Bell,
    note: 'Email and SMS delivery preferences are preview-only in this demo.',
  },
  {
    id: 'addresses',
    title: 'Saved Addresses',
    description: 'Manage home or studio shipping addresses for faster ordering.',
    icon: MapPin,
    note: 'Default demo location is set to Mumbai, Maharashtra.',
  },
  {
    id: 'privacy',
    title: 'Privacy',
    description: 'Control visibility of followed artisans and browsing history.',
    icon: Shield,
    note: 'Your profile, orders, saved products, and preferences are protected by Row Level Security in Supabase.',
  },
  {
    id: 'help',
    title: 'Help & Support',
    description: 'Craft care guides, buyer protection notes, and artisan contact help.',
    icon: HelpCircle,
    note: 'Support chat and order help connect here when backend services are added.',
  },
];

export function AccountSettings({ onLogout }) {
  const [selected, setSelected] = useState(null);

  return (
    <FadeUp className="space-y-6 border-t border-[#E6DDD0] pt-10">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A6F62]">
          Preferences
        </p>
        <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]">
          Account &amp; Preferences
        </h2>
      </div>

      <div className="divide-y divide-[#EFE8DC] overflow-hidden rounded-[22px] border border-[#E8E0D4] bg-white">
        {SETTINGS_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-[#FAF7F2]/75 cursor-pointer sm:px-6"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4EFE6] text-[#1F3B34]">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[#1E1A16]">
                  {item.title}
                </span>
                <span className="block truncate text-xs text-[#7A6F62]">
                  {item.description}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#A39889]" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      {/* Tasteful Log Out Action */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-[22px] border border-[#E9D7CC] bg-[#FCF7F4] px-6 py-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-[#1E1A16]">Signed in to your Buyer account</p>
          <p className="text-xs text-[#7A6F62]">
            Logging out returns you to the KalaSangam homepage and signs out your active session.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="md"
          leftIcon={LogOut}
          onClick={onLogout}
          className="border-[#DFBEB0] bg-white text-[#963E1F] hover:border-[#B8502C] hover:bg-[#FCF4F0]"
        >
          Log Out
        </Button>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || 'Preference'}
        description={selected?.description}
      >
        <div className="space-y-4">
          <p className="rounded-2xl border border-[#E8E0D4] bg-white p-4 text-sm leading-relaxed text-[#52493F]">
            {selected?.note}
          </p>
          <Button
            type="button"
            variant="secondary"
            size="md"
            className="w-full"
            onClick={() => setSelected(null)}
          >
            Got it
          </Button>
        </div>
      </Modal>
    </FadeUp>
  );
}
