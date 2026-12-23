import { DashboardLayout } from '../dashboard/DashboardLayout';
import { Layout } from './Layout';
import { useAuth } from '../../context/AuthContext';

/**
 * Shared route shell for pages accessible to both roles (Marketplace,
 * Product Details, Artisan Profile):
 * - Artisan sees the full Artisan Workspace sidebar & header
 * - Buyer & logged-out visitors see the clean public/Buyer navbar with ZERO seller tools
 */
export function SmartShell({
  title,
  subtitle,
  searchQuery,
  onSearchChange,
  children,
}) {
  const { isArtisan } = useAuth();

  if (isArtisan) {
    return (
      <DashboardLayout
        title={title}
        subtitle={subtitle}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
      >
        {children}
      </DashboardLayout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </div>
    </Layout>
  );
}
