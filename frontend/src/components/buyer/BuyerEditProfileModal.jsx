import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { ProfileAvatar } from '../profile/ProfileAvatar';
import { useLanguage } from '../../hooks/useLanguage';
import { cn } from '../../utils/cn';

const CRAFT_CATEGORY_CHIPS = [
  'Handloom',
  'Pottery',
  'Embroidery',
  'Woodcraft',
  'Metalcraft',
  'Textiles',
  'Jewellery',
  'Home Decor',
];

const PURCHASE_TYPE_OPTIONS = [
  { id: 'direct', labelKey: 'buyerProfile.purchaseTypeDirect' },
  { id: 'bulk', labelKey: 'buyerProfile.purchaseTypeBulk' },
  { id: 'negotiated', labelKey: 'buyerProfile.purchaseTypeNegotiated' },
];

/**
 * Dedicated B2B Buyer Edit Profile Modal supporting Individual vs Business Buyer,
 * contact details, business metadata, preferred categories, and purchase types.
 */
export function BuyerEditProfileModal({
  open,
  onClose,
  user,
  craftInterests = [],
  onSave,
}) {
  const { t } = useLanguage();

  const [avatarUrl, setAvatarUrl] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [buyerType, setBuyerType] = useState('individual');
  const [businessName, setBusinessName] = useState('');
  const [businessCategory, setBusinessCategory] = useState('');
  const [gstId, setGstId] = useState('');
  const [website, setWebsite] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [purchaseTypes, setPurchaseTypes] = useState(['direct', 'bulk']);

  useEffect(() => {
    if (!open) return;
    setAvatarUrl(user?.avatarUrl || null);
    setName(user?.name || '');
    setEmail(user?.email || user?.contact?.email || '');
    setPhone(user?.contact?.phone || '');
    setLocation(user?.location || '');
    setBio(user?.bio || '');
    setBuyerType(user?.buyerType || 'individual');
    setBusinessName(user?.business?.businessName || '');
    setBusinessCategory(user?.business?.businessCategory || '');
    setGstId(user?.business?.gstId || '');
    setWebsite(user?.business?.website || '');
    setSelectedCategories(craftInterests);
    setPurchaseTypes(user?.preferences?.purchaseTypes || ['direct', 'bulk']);
  }, [open, user, craftInterests]);

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const togglePurchaseType = (id) => {
    setPurchaseTypes((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave?.(
      {
        avatarUrl,
        name: name.trim(),
        email: email.trim(),
        location: location.trim(),
        bio: bio.trim(),
        buyerType,
        contact: {
          email: email.trim(),
          phone: phone.trim(),
        },
        business: {
          businessName: businessName.trim(),
          businessCategory: businessCategory.trim(),
          gstId: gstId.trim(),
          website: website.trim(),
        },
        preferences: {
          purchaseTypes: purchaseTypes.length > 0 ? purchaseTypes : ['direct'],
        },
      },
      selectedCategories
    );
    onClose?.();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('buyerProfile.editProfile')}
      description={t('buyerProfile.completeProfileDesc')}
      className="max-h-[92vh] max-w-2xl overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Avatar */}
        <div className="flex items-center gap-4 rounded-2xl border border-[#ECE4D6] bg-[#FAF7F2] p-4">
          <ProfileAvatar
            initials={user?.initials || 'KS'}
            avatarUrl={avatarUrl}
            tone="buyer"
            size="lg"
            editable
            onChangeAvatar={setAvatarUrl}
          />
          <p className="text-[11px] leading-relaxed text-[#7A6F62]">
            JPG, PNG or WEBP under 1.5 MB. Saved locally as a preview.
          </p>
        </div>

        {/* Buyer Type Selector */}
        <div>
          <span className="mb-2 block text-xs font-semibold text-[#1E1A16]">
            {t('buyerProfile.buyerType')}
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'individual', label: t('buyerProfile.individualBuyer') },
              { id: 'business', label: t('buyerProfile.businessBuyer') },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setBuyerType(opt.id)}
                className={cn(
                  'min-h-[42px] rounded-xl border px-3 text-xs font-semibold transition cursor-pointer',
                  buyerType === opt.id
                    ? 'border-[#1F3B34] bg-[#F2F7F4] text-[#1F3B34]'
                    : 'border-[#E2D8C7] bg-white text-[#52493F] hover:border-[#1F3B34]/40'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Personal & Contact */}
        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
              {t('buyerProfile.fullName')} *
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3.5 text-sm focus:border-[#1F3B34] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
              {t('buyerProfile.location')} *
            </span>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, State"
              className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3.5 text-sm focus:border-[#1F3B34] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
              {t('buyerProfile.email')}
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3.5 text-sm focus:border-[#1F3B34] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
              {t('buyerProfile.phone')}
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[#D7CCB9] bg-white px-3.5 text-sm focus:border-[#1F3B34] focus:outline-none"
            />
          </label>
        </div>

        {/* Optional Business Details (shown when Business Buyer is selected) */}
        {buyerType === 'business' && (
          <div className="grid gap-3.5 rounded-2xl border border-[#DCE6E1] bg-[#F7FAF8] p-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                {t('buyerProfile.businessName')}
              </span>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Heritage Living Co."
                className="min-h-[42px] w-full rounded-xl border border-[#CBDAD3] bg-white px-3.5 text-sm focus:border-[#1F3B34] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                {t('buyerProfile.businessCategory')}
              </span>
              <input
                type="text"
                value={businessCategory}
                onChange={(e) => setBusinessCategory(e.target.value)}
                placeholder="e.g. Handicraft Store / Boutique"
                className="min-h-[42px] w-full rounded-xl border border-[#CBDAD3] bg-white px-3.5 text-sm focus:border-[#1F3B34] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                {t('buyerProfile.gstPlaceholder')}
              </span>
              <input
                type="text"
                value={gstId}
                onChange={(e) => setGstId(e.target.value)}
                placeholder="e.g. 24XXXXX1234X1ZX"
                className="min-h-[42px] w-full rounded-xl border border-[#CBDAD3] bg-white px-3.5 text-sm focus:border-[#1F3B34] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
                {t('buyerProfile.website')}
              </span>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://example.com"
                className="min-h-[42px] w-full rounded-xl border border-[#CBDAD3] bg-white px-3.5 text-sm focus:border-[#1F3B34] focus:outline-none"
              />
            </label>
          </div>
        )}

        {/* Short Bio */}
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">
            {t('buyerProfile.shortBio')}
          </span>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-[#D7CCB9] bg-white px-3.5 py-2.5 text-sm leading-relaxed focus:border-[#1F3B34] focus:outline-none"
          />
        </label>

        {/* Preferred Craft Categories */}
        <div>
          <span className="mb-2 block text-xs font-semibold text-[#1E1A16]">
            {t('buyerProfile.preferredCategories')}
          </span>
          <div className="flex flex-wrap gap-2">
            {CRAFT_CATEGORY_CHIPS.map((cat) => {
              const active = selectedCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                    active
                      ? 'border-[#1F3B34] bg-[#1F3B34] text-white'
                      : 'border-[#E2D8C7] bg-white text-[#52493F] hover:border-[#1F3B34]'
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Preferred Purchase Types */}
        <div>
          <span className="mb-2 block text-xs font-semibold text-[#1E1A16]">
            {t('buyerProfile.preferredPurchaseTypes')}
          </span>
          <div className="flex flex-wrap gap-2">
            {PURCHASE_TYPE_OPTIONS.map((opt) => {
              const active = purchaseTypes.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => togglePurchaseType(opt.id)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                    active
                      ? 'border-[#B8502C] bg-[#FCF4F0] text-[#963E1F]'
                      : 'border-[#E2D8C7] bg-white text-[#52493F] hover:border-[#B8502C]'
                  )}
                >
                  {t(opt.labelKey)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex gap-2.5 border-t border-[#EFE8DC] pt-4">
          <Button type="button" variant="outline" size="md" onClick={onClose} className="flex-1">
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            variant="secondary"
            size="md"
            className="flex-1 bg-[#1F3B34] text-white hover:bg-[#172C26]"
          >
            {t('buyerProfile.saveChanges')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
