import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ProductListPage from './pages/ProductListPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
// Tạm ẩn trang Tự làm hộp quà (file vẫn giữ trong src/pages/CreateGiftBoxPage.jsx)
// import CreateGiftBoxPage from './pages/CreateGiftBoxPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import OrderLookupPage from './pages/OrderLookupPage';
import AboutPage from './pages/AboutPage';
import OrderGuidePage from './pages/OrderGuidePage';
import LoginPage from './pages/LoginPage';
import CartPage from './pages/CartPage';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';

// ... existing imports
import MobileBottomNav from './components/MobileBottomNav';

function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <AuthProvider>
      <CartProvider>
        <div className="flex flex-col min-h-screen font-sans">
          <Header />

          <main className="flex-grow pt-[68px] md:pt-[88px] pb-20 md:pb-0">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/san-pham" element={<ProductListPage />} />
              <Route path="/san-pham/:slug" element={<ProductDetailPage />} />
              <Route path="/thanh-toan" element={<CheckoutPage />} />
              <Route path="/tu-lam-hop-qua" element={<Navigate to="/san-pham" replace />} />
              <Route path="/kiem-tra-don-hang" element={<OrderLookupPage />} />
              <Route path="/huong-dan-dat-hang" element={<OrderGuidePage />} />
              <Route path="/gioi-thieu" element={<AboutPage />} />
              <Route path="/quan-tri" element={<AdminOrdersPage />} />
              <Route path="/dang-nhap" element={<LoginPage />} />
              <Route path="/gio-hang" element={<CartPage />} />
              {/* Chuyển hướng các đường dẫn cũ sang tiếng Việt */}
              <Route path="/bo-suu-tap" element={<Navigate to="/san-pham" replace />} />
              <Route path="/checkout" element={<Navigate to="/thanh-toan" replace />} />
              <Route path="/admin" element={<Navigate to="/quan-tri" replace />} />
              <Route path="/login" element={<Navigate to="/dang-nhap" replace />} />
            </Routes>
          </main>
          
          <Footer />
          <MobileBottomNav />
        </div>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
