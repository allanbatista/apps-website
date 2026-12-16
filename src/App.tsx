import { BrowserRouter, Route, Routes } from 'react-router';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { AppPage } from '@/pages/AppPage';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PrivacyPolicyPage } from '@/pages/PrivacyPolicyPage';
import { TermsOfUsePage } from '@/pages/TermsOfUsePage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path=":slug" element={<AppPage />} />
        <Route path=":slug/politica-de-privacidade" element={<PrivacyPolicyPage />} />
        <Route path=":slug/termos-de-uso" element={<TermsOfUsePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
