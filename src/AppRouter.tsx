import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from './config/queryClient';
import { NotificationProvider } from './components/ui/NotificationProvider';
import { MainApp } from './MainApp';
import { FeaturesPage } from './pages/FeaturesPage';
import { FAQPage } from './pages/FAQPage';
import { TermsPage } from './pages/TermsPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { Documentation } from './pages';
import Security from './pages/Security';
import PendingInvitations from './features/invitations/PendingInvitations';
import Home from './pages/Home';

const AppRouter: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <NotificationProvider>
        <Router>
          <Routes>
            {/* Main app route */}
            <Route path="/" element={<MainApp />} />
            <Route path="/home" element={<Home />} />
            
            {/* Separate pages for SEO */}
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/documentation" element={<Documentation />} />
            <Route path="/security" element={<Security />} />
            <Route path="/invitations" element={<PendingInvitations />} />
            
            {/* Catch all route - redirect to home */}
            <Route path="*" element={<MainApp />} />
          </Routes>
        </Router>
      </NotificationProvider>
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
};

export default AppRouter;