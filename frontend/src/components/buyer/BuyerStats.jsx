import { Heart, Package, Sparkles, Users } from 'lucide-react';
import { StaggerGroup, StaggerItem } from '../common/MotionPrimitives';

export function BuyerStats({
  ordersCount,
  savedCount,
  followedCount,
  interestsCount,
}) {
  const stats = [
    {
      label: 'Orders',
      value: ordersCount,
      hint: 'Demo order history',
      icon: Package,
      accent: 'bg-[#E2ECE8] text-[#1F3B34]',
    },
    {
      label: 'Saved Items',
      value: savedCount,
      hint: 'Craft wishlist',
      icon: Heart,
      accent: 'bg-[#F7E6DE] text-[#963E1F]',
    },
    {
      label: 'Artisans Followed',
      value: followedCount,
      hint: 'Makers you track',
      icon: Users,
      accent: 'bg-[#F4EBD9] text-[#7D5B26]',
    },
    {
      label: 'Craft Interests',
      value: interestsCount,
      hint: 'Personalizes picks',
      icon: Sparkles,
      accent: 'bg-[#F2ECE1] text-[#52493F]',
    },
  ];

  return (
    <StaggerGroup
      stagger={0.05}
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
    >
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <StaggerItem key={stat.label}>
            <div className="flex items-center gap-3.5 rounded-[20px] border border-[#E8E0D4] bg-white px-4 py-4 transition-colors duration-200 hover:border-[#D7CCB9] sm:px-5 sm:py-5">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${stat.accent}`}
              >
                <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-2xl font-medium leading-none tracking-[-0.025em] text-[#1E1A16] sm:text-[28px]">
                  {stat.value}
                </p>
                <p className="mt-1 truncate text-xs font-semibold text-[#52493F]">
                  {stat.label}
                </p>
                <p className="hidden truncate text-[11px] text-[#7A6F62] sm:block">
                  {stat.hint}
                </p>
              </div>
            </div>
          </StaggerItem>
        );
      })}
    </StaggerGroup>
  );
}
