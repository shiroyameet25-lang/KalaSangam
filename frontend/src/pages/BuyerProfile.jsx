import { Layout } from '../components/layout/Layout';
import { BuyerProfileContent } from '../components/buyer/BuyerProfileContent';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function BuyerProfile() {
  useDocumentTitle('Buyer Profile');

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <BuyerProfileContent />
      </div>
    </Layout>
  );
}
