import { useState } from 'react';
import {
  Bell,
  Globe,
  Lock,
  LogOut,
  Mail,
  Phone,
  Shield,
  Trash2,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { GlobalLanguageSelector } from '../common/GlobalLanguageSelector';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Cleanly separated Buyer Settings panel:
 * Account | Preferences | Privacy | Account Actions (Logout + Delete Account demo)
 */
export function BuyerSettingsPanel({ user, onUpdatePreferences, onLogout }) {
  const { t } = useLanguage();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const prefs = user?.preferences || {
    emailNotifications: true,
    orderUpdates: true,
    publicProfile: false,
    allowArtisanMessages: true,
  };

  const togglePref = (key) => {
    onUpdatePreferences?.({
      ...prefs,
      [key]: !prefs[key],
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. Account */}
      <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-6">
        <h2 className="font-display text-2xl font-medium text-[#1E1A16]">
          {t('buyerProfile.settingsAccount')}
        </h2>
        <div className="mt-4 divide-y divide-[#F2ECE1] text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 py-3.5">
            <span className="inline-flex items-center gap-2.5 text-[#52493F]">
              <Mail className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
              {t('buyerProfile.email')}
            </span>
            <span className="font-semibold text-[#1E1A16]">
              {user?.email || user?.contact?.email || '—'}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 py-3.5">
            <span className="inline-flex items-center gap-2.5 text-[#52493F]">
              <Phone className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
              {t('buyerProfile.phone')}
            </span>
            <span className="font-semibold text-[#1E1A16]">
              {user?.contact?.phone || '—'}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 py-3.5">
            <span className="inline-flex items-center gap-2.5 text-[#52493F]">
              <Lock className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
              {t('buyerProfile.settingsPassword')}
            </span>
            <span className="text-xs text-[#7A6F62]">
              {t('buyerProfile.settingsPasswordNote')}
            </span>
          </div>
        </div>
      </section>

      {/* 2. Preferences */}
      <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-6">
        <h2 className="font-display text-2xl font-medium text-[#1E1A16]">
          {t('buyerProfile.settingsPreferences')}
        </h2>
        <div className="mt-4 divide-y divide-[#F2ECE1] text-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            <span className="inline-flex items-center gap-2.5 text-[#52493F]">
              <Globe className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
              {t('buyerProfile.preferredLanguage')}
            </span>
            <GlobalLanguageSelector />
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
            <span className="inline-flex items-center gap-2.5 text-[#52493F]">
              <Bell className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
              {t('buyerProfile.settingsNotifications')}
            </span>
            <input
              type="checkbox"
              checked={Boolean(prefs.orderUpdates ?? true)}
              onChange={() => togglePref('orderUpdates')}
              className="h-4 w-4 accent-[#1F3B34]"
            />
          </label>
        </div>
      </section>

      {/* 3. Privacy */}
      <section className="rounded-[24px] border border-[#E8E0D4] bg-white p-6">
        <h2 className="font-display text-2xl font-medium text-[#1E1A16]">
          {t('buyerProfile.settingsPrivacy')}
        </h2>
        <div className="mt-4 divide-y divide-[#F2ECE1] text-sm">
          <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
            <span className="inline-flex items-center gap-2.5 text-[#52493F]">
              <Shield className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
              {t('buyerProfile.settingsVisibility')}
            </span>
            <input
              type="checkbox"
              checked={Boolean(prefs.publicProfile ?? false)}
              onChange={() => togglePref('publicProfile')}
              className="h-4 w-4 accent-[#1F3B34]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
            <span className="inline-flex items-center gap-2.5 text-[#52493F]">
              <Mail className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
              {t('buyerProfile.settingsCommPrefs')}
            </span>
            <input
              type="checkbox"
              checked={Boolean(prefs.allowArtisanMessages ?? true)}
              onChange={() => togglePref('allowArtisanMessages')}
              className="h-4 w-4 accent-[#1F3B34]"
            />
          </label>
        </div>
      </section>

      {/* 4. Account Actions */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-[24px] border border-[#E9D7CC] bg-[#FCF7F4] p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-medium text-[#1E1A16]">
            {t('buyerProfile.settingsActions')}
          </h2>
          <p className="mt-1 text-xs text-[#7A6F62]">{t('profile.logoutHint')}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={LogOut}
            onClick={onLogout}
            className="border-[#DFBEB0] bg-white text-[#963E1F] hover:border-[#B8502C]"
          >
            {t('nav.logout')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={Trash2}
            onClick={() => setDeleteOpen(true)}
            className="text-[#963E1F] hover:bg-[#F7E6DE]"
          >
            {t('buyerProfile.deleteAccount')}
          </Button>
        </div>
      </section>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={t('buyerProfile.deleteAccountTitle')}
        description={t('buyerProfile.deleteAccountDesc')}
      >
        <div className="flex gap-2.5">
          <Button type="button" variant="outline" size="md" className="flex-1" onClick={() => setDeleteOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            className="flex-1"
            onClick={() => {
              setDeleteOpen(false);
              onLogout?.();
            }}
          >
            {t('buyerProfile.confirmDelete')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
