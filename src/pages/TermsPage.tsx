
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import TermsModalContent from '../features/wallet/TermsModalContent';

export const TermsPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br via-green-900 to-slate-900">
      {/* @ts-ignore */}
      <Header currentPage="terms" />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TermsModalContent />
      </div>
      <Footer />
    </div>
  );
};