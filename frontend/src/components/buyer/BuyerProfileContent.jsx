import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BuyerProfileHero } from './BuyerProfileHero';
import { BuyerStats } from './BuyerStats';
import { ContactInfoCard } from '../profile/ContactInfoCard';
import { SavedAddressesSection } from './SavedAddressesSection';
import { BuyerPreferencesCard } from './BuyerPreferencesCard';
import { InterestSelector } from './InterestSelector';
import { RecentlyViewed } from './RecentlyViewed';
import { SavedPreview } from './SavedPreview';
import { RecentOrders } from './RecentOrders';
import { FollowedArtisans } from './FollowedArtisans';
import { RecommendedProducts } from './RecommendedProducts';
import { AccountSettingsCard } from '../profile/AccountSettingsCard';
import { EditProfileModal } from '../profile/EditProfileModal';
import { useAuth } from '../../context/AuthContext';
import { useCatalog } from '../../context/CatalogContext';
import { useCommerce } from '../../context/CommerceContext';

/**
 * Complete Buyer Account Profile experience (/profile/buyer, /buyer/profile, /buyer#profile).
 */
export function BuyerProfileContent() {
  const navigate = useNavigate();
  const [editModalOpen, setEditModalOpen] = useState(false);

  const {
    user,
    savedIds,
    craftInterests,
    followedArtisanIds,
    recentlyViewedIds,
    savedAddresses,
    toggleSaved,
    toggleInterest,
    toggleFollowArtisan,
    updateUserProfile,
    addAddress,
    updateAddress,
    removeAddress,
    logout,
  } = useAuth();
  const { products } = useCatalog();
  const { orders } = useCommerce();

  const savedProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          savedIds.includes(p.slug) || savedIds.includes(p.id) || (p.dbId && savedIds.includes(p.dbId))
      ),
    [products, savedIds]
  );

  const recentlyViewedProducts = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      map.set(p.id, p);
      if (p.slug) map.set(p.slug, p);
      if (p.dbId) map.set(p.dbId, p);
    }
    return recentlyViewedIds.map((id) => map.get(id)).filter(Boolean);
  }, [products, recentlyViewedIds]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div id="profile" className="scroll-mt-24 space-y-12 lg:space-y-14">
      <BuyerProfileHero user={user} onUpdateProfile={updateUserProfile} />

      <BuyerStats
        ordersCount={orders.length}
        savedCount={savedIds.length}
        followedCount={followedArtisanIds.length}
        interestsCount={craftInterests.length}
      />

      {/* Contact Info + Preferences */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ContactInfoCard
            contact={user?.contact}
            addressLabel="Delivery Address"
            onSave={(nextContact) => updateUserProfile({ contact: nextContact })}
          />
        </div>
        <div className="lg:col-span-6">
          <BuyerPreferencesCard
            preferences={user?.preferences}
            onChange={(nextPrefs) => updateUserProfile({ preferences: nextPrefs })}
          />
        </div>
      </div>

      {/* Saved Delivery Addresses */}
      <SavedAddressesSection
        addresses={savedAddresses}
        onAdd={addAddress}
        onUpdate={updateAddress}
        onRemove={removeAddress}
      />

      <InterestSelector selected={craftInterests} onToggle={toggleInterest} />

      <RecentlyViewed
        products={recentlyViewedProducts}
        savedIds={savedIds}
        onToggleSave={toggleSaved}
      />

      <SavedPreview products={savedProducts} onToggleSave={toggleSaved} />

      <RecentOrders orders={orders} />

      <FollowedArtisans
        followedIds={followedArtisanIds}
        onToggleFollow={toggleFollowArtisan}
      />

      <RecommendedProducts
        interests={craftInterests}
        savedIds={savedIds}
        onToggleSave={toggleSaved}
      />

      <AccountSettingsCard
        role="buyer"
        onEditProfile={() => setEditModalOpen(true)}
        onLogout={handleLogout}
      />

      <EditProfileModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        user={user}
        role="buyer"
        onSave={updateUserProfile}
      />
    </div>
  );
}
