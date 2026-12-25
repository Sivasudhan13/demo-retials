import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import {
  AuthModal,
  CartDrawer,
  ColorSearchModal,
  ImageSearchModal,
  PromoPopupModal,
} from './components/Modals';
import HomePage from './pages/HomePage';
import CollectionPage from './pages/CollectionPage';
import ProductDetailPage from './pages/ProductDetailPage';
import VirtualShoppingPage from './pages/VirtualShoppingPage';
import AboutPage from './pages/AboutPage';
import BlogsPage from './pages/BlogsPage';
import WishlistPage from './pages/WishlistPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import FeedbackPage from './pages/FeedbackPage';
import ImageSearchPage from './pages/ImageSearchPage';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, search]);
  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/collections/:slug" element={<CollectionPage />} />
              <Route path="/products/:slug" element={<ProductDetailPage />} />
              <Route path="/virtual-shopping" element={<VirtualShoppingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/blogs" element={<BlogsPage />} />
              <Route path="/blogs/:slug" element={<BlogsPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/track-order" element={<OrdersPage />} />
              <Route path="/feedback/:token" element={<FeedbackPage />} />
              <Route path="/image-search" element={<ImageSearchPage />} />
            </Routes>
          </main>
          <Footer />

          {/* Global Modals & Drawers */}
          <PromoPopupModal />
          <ColorSearchModal />
          <ImageSearchModal />
          <AuthModal />
          <CartDrawer />
        </div>
      </BrowserRouter>
    </StoreProvider>
  );
}
