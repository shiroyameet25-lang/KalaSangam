import { useEffect, useState } from 'react';
import { DashboardSidebar } from './DashboardSidebar';
import { DashboardHeader } from './DashboardHeader';

/**
 * Reusable Artisan Workspace Shell used by Dashboard and upcoming studio screens.
 * Keeps the public Landing Page chrome completely untouched.
 */
export function DashboardLayout({
  title,
  subtitle,
  searchQuery = '',
  onSearchChange,
  children,
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Default to slim icon rail on tablet widths so content breathes nicely
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px) and (max-width: 1120px)');
    const sync = () => setSidebarCollapsed(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-[#FAF7F2] text-[#1E1A16]">
      <DashboardSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          title={title}
          subtitle={subtitle}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="paper-grain flex-1">
          <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
