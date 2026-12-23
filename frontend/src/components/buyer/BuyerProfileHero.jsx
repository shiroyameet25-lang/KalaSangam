import { useState } from 'react';
import {
  Calendar,
  Check,
  Edit3,
  Mail,
  MapPin,
  Settings,
  Share2,
  ShoppingBag,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ProfileAvatar } from '../profile/ProfileAvatar';
import { EditProfileModal } from '../profile/EditProfileModal';
import { FadeUp } from '../common/MotionPrimitives';

export function BuyerProfileHero({ user, onUpdateProfile }) {
  const [editOpen, setEditOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const memberSince = user?.memberSince || '2026';

  const handleShare = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
    } catch {
      // ignore
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <>
      <FadeUp className="jaali-pattern relative overflow-hidden rounded-[26px] border border-[#E6DDD0] bg-[#FAF6F0] px-6 py-8 sm:px-9 sm:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-[#1F3B34]/[0.06] blur-3xl"
        />

        <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-6">
            <ProfileAvatar
              initials={user?.initials || 'AM'}
              avatarUrl={user?.avatarUrl}
              alt={user?.name}
              tone="buyer"
              size="xl"
            />

            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-3xl font-medium leading-tight tracking-[-0.025em] text-[#1E1A16] sm:text-[38px]">
                  {user?.name || 'Aarav Mehta'}
                </h1>
                <Badge tone="forest" icon={ShoppingBag}>
                  Buyer
                </Badge>
                {user?.username && (
                  <span className="text-xs font-medium text-[#7A6F62]">{user.username}</span>
                )}
              </div>

              <div className="flex flex-col gap-1.5 text-sm text-[#52493F] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-1">
                <span className="inline-flex items-center gap-1.5 break-all">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#7A6F62]" aria-hidden="true" />
                  <span>{user?.email || 'buyer@example.com'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B8502C]" aria-hidden="true" />
                  <span>{user?.location || 'Mumbai, Maharashtra'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#7A6F62]">
                  <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Member since {memberSince}</span>
                </span>
              </div>

              {user?.bio && (
                <p className="max-w-xl text-sm leading-relaxed text-[#52493F]">
                  {user.bio}
                </p>
              )}
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-wrap items-center gap-2.5 sm:w-auto">
            <Button
              type="button"
              variant="secondary"
              size="md"
              leftIcon={Edit3}
              onClick={() => setEditOpen(true)}
              className="flex-1 sm:flex-none"
            >
              Edit Profile
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={Settings}
              onClick={() => document.getElementById('settings')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Settings
            </Button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share buyer profile"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[#DFD5C5] bg-white px-3.5 text-xs font-semibold text-[#1E1A16] transition hover:border-[#1E1A16]/40 cursor-pointer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
              ) : (
                <Share2 className="h-4 w-4 text-[#52493F]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </FadeUp>

      <EditProfileModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        user={user}
        role="buyer"
        onSave={onUpdateProfile}
      />
    </>
  );
}
