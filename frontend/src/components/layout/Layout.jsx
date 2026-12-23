import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { RoleChoiceModal } from '../auth/RoleChoiceModal';
import { useAuth } from '../../context/AuthContext';

export function Layout({ children }) {
  const { roleModalOpen, openRoleModal, closeRoleModal } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#1E1A16]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#1E1A16] focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <Navbar onOpenLogin={openRoleModal} />

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <Footer />

      <RoleChoiceModal open={roleModalOpen} onClose={closeRoleModal} />
    </div>
  );
}
