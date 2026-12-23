import { useState } from 'react';
import {
  Bell,
  ChevronRight,
  Globe,
  HelpCircle,
  LogOut,
  Phone,
  Shield,
  User,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useLanguage } from '../../hooks/useLanguage';

export function AccountSettingsCard({
  role = 'artisan',
  onEditProfile,
  onLogout,
}) {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(null);

  const items = [
    {
      id: 'personal',
      title: t('profile.settingsItems.personalTitle'),
      description: t('profile.settingsItems.personalDesc'),
      icon: User,
      action: () => onEditProfile?.(),
    },
    {
      id: 'contact',
      title: t('profile.settingsItems.contactTitle'),
      description: t('profile.settingsItems.contactDesc'),
      icon: Phone,
      note: t('profile.editContact'),
    },
    {
      id: 'language',
      title: t('profile.settingsItems.languageTitle'),
      description: t('profile.settingsItems.languageDesc'),
      icon: Globe,
      note: t('profile.settingsItems.languageDesc'),
    },
    {
      id: 'notifications',
      title: t('profile.settingsItems.notificationsTitle'),
      description: t('profile.settingsItems.notificationsDesc'),
      icon: Bell,
      note: t('common.demoNote'),
    },
    {
      id: 'privacy',
      title: t('profile.settingsItems.privacyTitle'),
      description: t('profile.settingsItems.privacyDesc'),
      icon: Shield,
      note: t('common.demoNote'),
    },
    {
      id: 'help',
      title: t('profile.settingsItems.helpTitle'),
      description: t('profile.settingsItems.helpDesc'),
      icon: HelpCircle,
      note: t('common.demoNote'),
    },
  ];

  return (
    <section id="settings" className="scroll-mt-24 space-y-5 border-t border-[#E6DDD0] pt-10">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A6F62]">
          {t('profile.accountControls')}
        </p>
        <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-[#1E1A16] sm:text-[28px]">
          {t('profile.accountSettings')}
        </h2>
      </div>

      <div className="divide-y divide-[#EFE8DC] overflow-hidden rounded-[22px] border border-[#E8E0D4] bg-white">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.action) item.action();
                else setSelected(item);
              }}
              className="flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-[#FAF7F2]/75 cursor-pointer sm:px-6"
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  role === 'buyer'
                    ? 'bg-[#F2F7F4] text-[#1F3B34]'
                    : 'bg-[#FCF4F0] text-[#963E1F]'
                }`}
              >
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

      <div className="flex flex-col items-start justify-between gap-4 rounded-[22px] border border-[#E9D7CC] bg-[#FCF7F4] px-6 py-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-[#1E1A16]">
            {t('profile.signedInAs', {
              role: role === 'buyer' ? t('auth.roleBuyerLabel') : t('auth.roleArtisanLabel'),
            })}
          </p>
          <p className="text-xs text-[#7A6F62]">
            {t('profile.logoutHint')}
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
          {t('nav.logout')}
        </Button>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || t('nav.settings')}
        description={selected?.description}
      >
        <div className="space-y-4">
          <p className="rounded-2xl border border-[#E8E0D4] bg-white p-4 text-sm leading-relaxed text-[#52493F]">
            {selected?.note}
          </p>
          <Button type="button" variant="secondary" size="md" className="w-full" onClick={() => setSelected(null)}>
            {t('common.close')}
          </Button>
        </div>
      </Modal>
    </section>
  );
}
