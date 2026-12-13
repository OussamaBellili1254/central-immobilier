import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from '@/context/AuthContext';
import { SiteSettingsProvider } from '@/hooks/useSiteSettings';
import { ToastProvider } from '@/components/ui/Toast';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { AdminRoute } from '@/components/admin/AdminRoute';
import { PageLoader } from '@/components/ui/Spinner';

import { HomePage } from '@/pages/public/HomePage';
import { ListingsPage } from '@/pages/public/ListingsPage';
import { PropertyDetailPage } from '@/pages/public/PropertyDetailPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { ConfierMonBienPage } from '@/pages/public/ConfierMonBienPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';

const AdminLoginPage = lazy(() => import('@/pages/admin/AdminLoginPage').then(m => ({ default: m.AdminLoginPage })));
const AdminForgotPasswordPage = lazy(() => import('@/pages/admin/AdminForgotPasswordPage').then(m => ({ default: m.AdminForgotPasswordPage })));
const AdminResetPasswordPage = lazy(() => import('@/pages/admin/AdminResetPasswordPage').then(m => ({ default: m.AdminResetPasswordPage })));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const AdminPropertiesPage = lazy(() => import('@/pages/admin/AdminPropertiesPage').then(m => ({ default: m.AdminPropertiesPage })));
const AdminPropertyNewPage = lazy(() => import('@/pages/admin/AdminPropertyNewPage').then(m => ({ default: m.AdminPropertyNewPage })));
const AdminPropertyEditPage = lazy(() => import('@/pages/admin/AdminPropertyEditPage').then(m => ({ default: m.AdminPropertyEditPage })));
const AdminInquiriesPage = lazy(() => import('@/pages/admin/AdminInquiriesPage').then(m => ({ default: m.AdminInquiriesPage })));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage').then(m => ({ default: m.AdminSettingsPage })));

export default function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <SiteSettingsProvider>
          <ToastProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Suspense fallback={<div className="min-h-screen bg-sand-50 flex items-center justify-center"><PageLoader label="Chargement…" /></div>}>
              <Routes>
                {/* Public */}
                <Route element={<PublicLayout />}>
                  <Route index element={<HomePage />} />
                  <Route path="biens" element={<ListingsPage />} />
                  <Route path="biens/:slug" element={<PropertyDetailPage />} />
                  <Route path="contact" element={<ContactPage />} />
                  <Route path="confier-mon-bien" element={<ConfierMonBienPage />} />
                  <Route path="a-propos" element={<AboutPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                {/* Admin auth (public) */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin/mot-de-passe-oublie" element={<AdminForgotPasswordPage />} />
                <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />
                <Route path="/admin/reinitialiser-mot-de-passe" element={<Navigate to="/admin/reset-password" replace />} />

                {/* Admin protected */}
                <Route path="/admin" element={<AdminRoute />}>
                  <Route element={<AdminLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="biens" element={<AdminPropertiesPage />} />
                    <Route path="biens/nouveau" element={<AdminPropertyNewPage />} />
                    <Route path="biens/:id/modifier" element={<AdminPropertyEditPage />} />
                    <Route path="demandes" element={<AdminInquiriesPage />} />
                    <Route path="parametres" element={<AdminSettingsPage />} />
                    <Route path="*" element={<Navigate to="/admin" replace />} />
                  </Route>
                </Route>
              </Routes>
              </Suspense>
            </BrowserRouter>
          </ToastProvider>
        </SiteSettingsProvider>
      </AuthProvider>
    </HelmetProvider>
  );
}
