import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

/**
 * Shared Profile Hub top header with clean horizontally scrollable segmented
 * navigation on mobile and crisp desktop tabs.
 */
export function ProfileHubHeader({
  title = 'Profile',
  subtitle,
  tabs = [],
  tone = 'artisan', // 'artisan' | 'buyer'
}) {
  const activeColor = tone === 'buyer' ? 'text-[#1F3B34]' : 'text-[#963E1F]';
  const indicatorColor = tone === 'buyer' ? 'bg-[#1F3B34]' : 'bg-[#B8502C]';

  return (
    <div className="space-y-5 border-b border-[#E6DDD0]">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-[-0.025em] text-[#1E1A16] sm:text-[38px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-[#52493F] sm:text-[15px]">{subtitle}</p>
        )}
      </div>

      <nav
        aria-label="Profile hub sections"
        className="-mb-px flex gap-1 overflow-x-auto pb-0 [scrollbar-width:none]"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={Boolean(tab.end)}
              className={({ isActive }) =>
                cn(
                  'relative inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap px-4 text-sm font-medium transition-colors',
                  isActive
                    ? cn('font-semibold', activeColor)
                    : 'text-[#6D6255] hover:text-[#1E1A16]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {Icon && <Icon className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />}
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && tab.count > 0 && (
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10.5px] font-semibold',
                        isActive
                          ? tone === 'buyer'
                            ? 'bg-[#E2ECE8] text-[#1F3B34]'
                            : 'bg-[#FCF4F0] text-[#963E1F]'
                          : 'bg-[#F2ECE1] text-[#52493F]'
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                  {isActive && (
                    <motion.span
                      layoutId={`profile-hub-tab-${tone}`}
                      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                      className={cn(
                        'absolute inset-x-2 bottom-0 h-[2.5px] rounded-t-full',
                        indicatorColor
                      )}
                    />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
