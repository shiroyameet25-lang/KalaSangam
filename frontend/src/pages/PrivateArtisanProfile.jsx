import { ArtisanProfileHub } from './ArtisanProfileHub';

/**
 * PRIVATE ARTISAN PROFILE — Route: /artisan/profile/*
 * Strictly for the logged-in artisan (RoleGuard role="artisan").
 * Never accessible as the public marketplace storefront (/artisan/:id).
 */
export function PrivateArtisanProfile({ tab = 'profile' }) {
  return <ArtisanProfileHub tab={tab} />;
}
