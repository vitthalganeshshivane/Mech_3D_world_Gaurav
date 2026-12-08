import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { CartProvider } from './context/CartContext';
import PublicLayout from './layouts/PublicLayout';
import AccountLayout from './layouts/AccountLayout';
import AdminLayout from './layouts/AdminLayout';
import { RequireCustomer, RequireAdmin } from './routes/ProtectedRoutes';
import LoadingSpinner from './components/common/LoadingSpinner';

import HomePage from './pages/public/HomePage';
import ProductsPage from './pages/public/ProductsPage';
import ProductDetailPage from './pages/public/ProductDetailPage';
import CustomPrintingPage from './pages/public/CustomPrintingPage';
import {
  AboutPage,
  ServicesPage,
  ContactPage,
  PrivacyPolicyPage,
  TermsPage,
  NotFoundPage,
} from './pages/public/StaticPages';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';

import AccountOverviewPage from './pages/account/AccountOverviewPage';
import ProfilePage from './pages/account/ProfilePage';
import CartPage from './pages/account/CartPage';
import { WishlistPage, CollectionsPage } from './pages/account/WishlistCollectionsPage';
import AddressesPage from './pages/account/AddressesPage';
import EnquiriesPage from './pages/account/EnquiriesPage';
import EnquiryDetailPage from './pages/account/EnquiryDetailPage';
import { NotificationsPage, MyReviewsPage } from './pages/account/NotificationsReviewsPage';

const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage'));
const AdminProductFormPage = lazy(() => import('./pages/admin/AdminProductFormPage'));
const AdminEnquiriesPage = lazy(() => import('./pages/admin/AdminEnquiriesPage'));
const AdminEnquiryDetailPage = lazy(() => import('./pages/admin/AdminEnquiryDetailPage'));
const AdminCategoriesPage = lazy(() =>
  import('./pages/admin/AdminTaxonomyPages').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminMaterialsPage = lazy(() =>
  import('./pages/admin/AdminTaxonomyPages').then((m) => ({ default: m.AdminMaterialsPage }))
);
const AdminColoursPage = lazy(() =>
  import('./pages/admin/AdminTaxonomyPages').then((m) => ({ default: m.AdminColoursPage }))
);
const AdminQuotationsPage = lazy(() =>
  import('./pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminQuotationsPage }))
);
const AdminProductionPage = lazy(() =>
  import('./pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminProductionPage }))
);
const AdminDeliveriesPage = lazy(() =>
  import('./pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminDeliveriesPage }))
);
const AdminCustomersPage = lazy(() =>
  import('./pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminCustomersPage }))
);
const AdminReviewsPage = lazy(() =>
  import('./pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminReviewsPage }))
);
const AdminNotificationsPage = lazy(() =>
  import('./pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminNotificationsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminOperationsPages').then((m) => ({ default: m.AdminSettingsPage }))
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsProvider>
          <CartProvider>
            <Suspense fallback={<LoadingSpinner label="Loading page..." />}>
              <Routes>
                {/* Public Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />
                  <Route path="/categories/:slug" element={<ProductsPage />} />
                  <Route path="/custom-printing" element={<CustomPrintingPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms-and-conditions" element={<TermsPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                </Route>

                {/* Customer Account Dashboard */}
                <Route
                  path="/account"
                  element={
                    <RequireCustomer>
                      <AccountLayout />
                    </RequireCustomer>
                  }
                >
                  <Route index element={<AccountOverviewPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="cart" element={<CartPage />} />
                  <Route path="wishlist" element={<WishlistPage />} />
                  <Route path="collections" element={<CollectionsPage />} />
                  <Route path="enquiries" element={<EnquiriesPage />} />
                  <Route path="enquiries/:id" element={<EnquiryDetailPage />} />
                  <Route path="addresses" element={<AddressesPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="reviews" element={<MyReviewsPage />} />
                </Route>

                {/* Admin Auth & Dashboard */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route
                  path="/admin"
                  element={
                    <RequireAdmin>
                      <AdminLayout />
                    </RequireAdmin>
                  }
                >
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboardPage />} />
                  <Route path="products" element={<AdminProductsPage />} />
                  <Route path="products/create" element={<AdminProductFormPage />} />
                  <Route path="products/:id/edit" element={<AdminProductFormPage />} />
                  <Route path="categories" element={<AdminCategoriesPage />} />
                  <Route path="materials" element={<AdminMaterialsPage />} />
                  <Route path="colours" element={<AdminColoursPage />} />
                  <Route path="enquiries" element={<AdminEnquiriesPage />} />
                  <Route path="enquiries/:id" element={<AdminEnquiryDetailPage />} />
                  <Route path="quotations" element={<AdminQuotationsPage />} />
                  <Route path="production" element={<AdminProductionPage />} />
                  <Route path="deliveries" element={<AdminDeliveriesPage />} />
                  <Route path="customers" element={<AdminCustomersPage />} />
                  <Route path="reviews" element={<AdminReviewsPage />} />
                  <Route path="notifications" element={<AdminNotificationsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </CartProvider>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
