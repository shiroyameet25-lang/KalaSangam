import { lazy, Suspense, useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Layout } from './components/layout/Layout';
import { RoleGuard } from './components/auth/RoleGuard';
import { PageTransition } from './components/common/PageTransition';
import { PageSkeleton } from './components/common/PageSkeleton';
import { RouteErrorBoundary } from './components/common/RouteErrorBoundary';
import { ScrollRevealSystem } from './components/common/ScrollRevealSystem';
import { DevBackendStatus } from './components/common/DevBackendStatus';
import { routeLoaders } from './utils/routePrefetch';

// Route-level code splitting sharing loaders with hover/focus prefetching
const LandingPage = lazy(() =>
  routeLoaders.landing().then((m) => ({ default: m.LandingPage }))
);
const LoginChoice = lazy(() =>
  routeLoaders.loginChoice().then((m) => ({ default: m.LoginChoice }))
);
const ArtisanLogin = lazy(() =>
  routeLoaders.artisanLogin().then((m) => ({ default: m.ArtisanLogin }))
);
const BuyerLogin = lazy(() =>
  routeLoaders.buyerLogin().then((m) => ({ default: m.BuyerLogin }))
);
const ArtisanSignup = lazy(() =>
  routeLoaders.artisanSignup().then((m) => ({ default: m.ArtisanSignup }))
);
const BuyerSignup = lazy(() =>
  routeLoaders.buyerSignup().then((m) => ({ default: m.BuyerSignup }))
);
const ResetPassword = lazy(() =>
  import('./pages/ResetPassword').then((m) => ({ default: m.ResetPassword }))
);
const GoogleAuthCallback = lazy(() =>
  import('./pages/GoogleAuthCallback').then((m) => ({ default: m.GoogleAuthCallback }))
);
const Dashboard = lazy(() =>
  routeLoaders.dashboard().then((m) => ({ default: m.Dashboard }))
);
const MyProducts = lazy(() =>
  routeLoaders.myProducts().then((m) => ({ default: m.MyProducts }))
);
const AddProduct = lazy(() =>
  routeLoaders.addProduct().then((m) => ({ default: m.AddProduct }))
);
const AIImageStudio = lazy(() =>
  routeLoaders.aiImageStudio().then((m) => ({ default: m.AIImageStudio }))
);
const AutoCataloger = lazy(() =>
  routeLoaders.autoCataloger().then((m) => ({ default: m.AutoCataloger }))
);
const PricingAssistant = lazy(() =>
  routeLoaders.pricingAssistant().then((m) => ({ default: m.PricingAssistant }))
);
const PrivateArtisanProfile = lazy(() =>
  routeLoaders.privateArtisanProfile().then((m) => ({ default: m.PrivateArtisanProfile }))
);
const BuyerProfileHub = lazy(() =>
  routeLoaders.buyerProfileHub().then((m) => ({ default: m.BuyerProfileHub }))
);
const BuyerDeals = lazy(() =>
  routeLoaders.buyerDeals().then((m) => ({ default: m.BuyerDeals }))
);
const ArtisanOffers = lazy(() =>
  routeLoaders.artisanOffers().then((m) => ({ default: m.ArtisanOffers }))
);
const BuyerSaved = lazy(() =>
  routeLoaders.buyerSaved().then((m) => ({ default: m.BuyerSaved }))
);
const BuyerOrders = lazy(() =>
  routeLoaders.buyerOrders().then((m) => ({ default: m.BuyerOrders }))
);
const Marketplace = lazy(() =>
  routeLoaders.marketplace().then((m) => ({ default: m.Marketplace }))
);
const ProductDetails = lazy(() =>
  routeLoaders.productDetails().then((m) => ({ default: m.ProductDetails }))
);
const PublicArtisanProfile = lazy(() =>
  routeLoaders.publicArtisanProfile().then((m) => ({ default: m.PublicArtisanProfile }))
);
const CartPage = lazy(() =>
  routeLoaders.cart().then((m) => ({ default: m.CartPage }))
);
const CheckoutPage = lazy(() =>
  routeLoaders.checkout().then((m) => ({ default: m.CheckoutPage }))
);
const OrderDetailsPage = lazy(() =>
  routeLoaders.orderDetails().then((m) => ({ default: m.OrderDetailsPage }))
);
const NotFound = lazy(() =>
  routeLoaders.notFound().then((m) => ({ default: m.NotFound }))
);

function LegacyProductRedirect() {
  const { id } = useParams();
  return <Navigate to={`/marketplace/product/${id}`} replace />;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <RouteErrorBoundary resetKey={location.pathname}>
      <Suspense fallback={<PageSkeleton />}>
        <Routes location={location} key={location.pathname}>
          {/* 1. Public Landing Page */}
          <Route
            path="/"
            element={
              <Layout>
                <PageTransition>
                  <LandingPage />
                </PageTransition>
              </Layout>
            }
          />

          {/* Separate Authentication & Signup Paths */}
          <Route
            path="/login"
            element={
              <PageTransition>
                <LoginChoice />
              </PageTransition>
            }
          />
          <Route
            path="/login/artisan"
            element={
              <PageTransition>
                <ArtisanLogin />
              </PageTransition>
            }
          />
          <Route
            path="/login/buyer"
            element={
              <PageTransition>
                <BuyerLogin />
              </PageTransition>
            }
          />
          <Route
            path="/signup/artisan"
            element={
              <PageTransition>
                <ArtisanSignup />
              </PageTransition>
            }
          />
          <Route
            path="/signup/buyer"
            element={
              <PageTransition>
                <BuyerSignup />
              </PageTransition>
            }
          />
          <Route
            path="/reset-password"
            element={
              <PageTransition>
                <ResetPassword />
              </PageTransition>
            }
          />
          <Route
            path="/auth/callback"
            element={
              <PageTransition>
                <GoogleAuthCallback />
              </PageTransition>
            }
          />

          {/* Artisan-Only Routes */}
          <Route
            path="/dashboard"
            element={
              <RoleGuard role="artisan">
                <PageTransition>
                  <Dashboard />
                </PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/my-products"
            element={
              <RoleGuard role="artisan">
                <PageTransition>
                  <MyProducts />
                </PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/add-product"
            element={
              <RoleGuard role="artisan">
                <PageTransition>
                  <AddProduct />
                </PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/ai-image-studio"
            element={
              <RoleGuard role="artisan">
                <PageTransition>
                  <AIImageStudio />
                </PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/auto-cataloger"
            element={
              <RoleGuard role="artisan">
                <PageTransition>
                  <AutoCataloger />
                </PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/pricing-assistant"
            element={
              <RoleGuard role="artisan">
                <PageTransition>
                  <PricingAssistant />
                </PageTransition>
              </RoleGuard>
            }
          />

          {/* Buyer Root Redirects Directly to Marketplace */}
          <Route path="/buyer" element={<Navigate to="/marketplace" replace />} />
          <Route
            path="/buyer-offers"
            element={
              <RoleGuard role="artisan">
                <PageTransition>
                  <ArtisanOffers />
                </PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/my-deals"
            element={
              <RoleGuard role="buyer">
                <PageTransition>
                  <BuyerDeals />
                </PageTransition>
              </RoleGuard>
            }
          />
          {/* Nested PRIVATE Artisan Profile Hub (BEFORE /artisan/:id) */}
          <Route
            path="/artisan/profile"
            element={
              <RoleGuard role="artisan">
                <PageTransition><PrivateArtisanProfile tab="profile" /></PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/artisan/profile/products"
            element={
              <RoleGuard role="artisan">
                <PageTransition><PrivateArtisanProfile tab="products" /></PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/artisan/profile/sales"
            element={
              <RoleGuard role="artisan">
                <PageTransition><PrivateArtisanProfile tab="sales" /></PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/artisan/profile/deals"
            element={
              <RoleGuard role="artisan">
                <PageTransition><PrivateArtisanProfile tab="deals" /></PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/artisan/profile/settings"
            element={
              <RoleGuard role="artisan">
                <PageTransition><PrivateArtisanProfile tab="settings" /></PageTransition>
              </RoleGuard>
            }
          />

          {/* Nested Buyer Profile Hub */}
          <Route
            path="/buyer/profile"
            element={
              <RoleGuard role="buyer">
                <PageTransition><BuyerProfileHub tab="profile" /></PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/buyer/profile/orders"
            element={
              <RoleGuard role="buyer">
                <PageTransition><BuyerProfileHub tab="orders" /></PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/buyer/profile/purchases"
            element={<Navigate to="/buyer/profile/orders" replace />}
          />
          <Route
            path="/buyer/profile/saved"
            element={
              <RoleGuard role="buyer">
                <PageTransition><BuyerProfileHub tab="saved" /></PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/buyer/profile/deals"
            element={
              <RoleGuard role="buyer">
                <PageTransition><BuyerProfileHub tab="deals" /></PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/buyer/profile/addresses"
            element={
              <RoleGuard role="buyer">
                <PageTransition><BuyerProfileHub tab="addresses" /></PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/buyer/profile/settings"
            element={
              <RoleGuard role="buyer">
                <PageTransition><BuyerProfileHub tab="settings" /></PageTransition>
              </RoleGuard>
            }
          />

          {/* Backwards-compatible profile redirects */}
          <Route path="/profile/artisan" element={<Navigate to="/artisan/profile" replace />} />
          <Route path="/profile/buyer" element={<Navigate to="/buyer/profile" replace />} />
          <Route
            path="/saved"
            element={
              <RoleGuard role="buyer">
                <PageTransition>
                  <BuyerSaved />
                </PageTransition>
              </RoleGuard>
            }
          />
          <Route
            path="/orders"
            element={
              <RoleGuard role="buyer">
                <PageTransition>
                  <BuyerOrders />
                </PageTransition>
              </RoleGuard>
            }
          />

          {/* Cart, Checkout & Order Tracking (Accessible to Buyers & Artisans buying from peers) */}
          <Route
            path="/buyer/cart"
            element={
              <PageTransition>
                <CartPage />
              </PageTransition>
            }
          />
          <Route path="/cart" element={<Navigate to="/buyer/cart" replace />} />
          <Route
            path="/buyer/checkout"
            element={
              <PageTransition>
                <CheckoutPage />
              </PageTransition>
            }
          />
          <Route path="/checkout" element={<Navigate to="/buyer/checkout" replace />} />
          <Route
            path="/buyer/orders/:orderId"
            element={
              <PageTransition>
                <OrderDetailsPage />
              </PageTransition>
            }
          />
          <Route
            path="/orders/:orderId"
            element={
              <PageTransition>
                <OrderDetailsPage />
              </PageTransition>
            }
          />

          {/* Shared Routes (adapts shell & actions based on active role) */}
          <Route
            path="/marketplace"
            element={
              <PageTransition>
                <Marketplace />
              </PageTransition>
            }
          />
          <Route
            path="/marketplace/product/:id"
            element={
              <PageTransition>
                <ProductDetails />
              </PageTransition>
            }
          />
          <Route
            path="/artisan/:id"
            element={
              <PageTransition>
                <PublicArtisanProfile />
              </PageTransition>
            }
          />

          {/* Backwards-compatible redirects from earlier draft paths */}
          <Route path="/how-it-works" element={<Navigate to="/" replace />} />
          <Route path="/products/new" element={<Navigate to="/add-product" replace />} />
          <Route path="/studio" element={<Navigate to="/ai-image-studio" replace />} />
          <Route path="/cataloger" element={<Navigate to="/auto-cataloger" replace />} />
          <Route path="/pricing" element={<Navigate to="/pricing-assistant" replace />} />
          <Route path="/products/:id" element={<LegacyProductRedirect />} />

          {/* 404 Not Found */}
          <Route
            path="*"
            element={
              <Layout>
                <PageTransition>
                  <NotFound />
                </PageTransition>
              </Layout>
            }
          />
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTop />
        <ScrollRevealSystem />
        <AnimatedRoutes />
        {import.meta.env.DEV && <DevBackendStatus />}
      </BrowserRouter>
    </MotionConfig>
  );
}
