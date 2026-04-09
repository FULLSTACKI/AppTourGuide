import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import SellerLayout from '../components/SellerLayout';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import PlaceListPage from '../pages/PlaceListPage';
import PlaceForm from '../pages/PlaceForm';
import DishListPage from '../pages/DishListPage';
import DishForm from '../pages/DishForm';
import OrderDashboard from '../pages/OrderDashboard';
import MenuDashboard from '../pages/MenuDashboard';
import RevenueDashboard from '../pages/RevenueDashboard';
import AccountPage from '../pages/AccountPage';

/* ── Placeholder pages (to be implemented) ── */
const ForgotPasswordPlaceholder: React.FC = () => (
  <div className="min-h-dvh flex items-center justify-center bg-gradient-to-br from-orange-100 via-rose-50 to-amber-50 px-4">
    <div className="text-center bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-10 max-w-md w-full">
      <span className="text-5xl">🔑</span>
      <h1 className="text-2xl font-bold text-gray-800 mt-4">Quên mật khẩu</h1>
      <p className="text-gray-500 mt-2">Tính năng đang được phát triển.</p>
      <a href="/login" className="inline-block mt-6 text-[#FE6A34] font-semibold hover:text-orange-700">
        ← Quay lại đăng nhập
      </a>
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public login */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPlaceholder />} />

          {/* Protected seller dashboard */}
          <Route path="dashboard" element={<ProtectedRoute />}>
            {/* Orders — full-screen mobile view (no sidebar) */}
            <Route index element={<Navigate to="orders" replace />} />
            <Route path="orders" element={<OrderDashboard />} />

            {/* Menu Management — full-screen mobile view (no sidebar) */}
            <Route path="menu" element={<MenuDashboard />} />

            {/* Revenue analytics */}
            <Route path="revenue" element={<RevenueDashboard />} />

            {/* Placeholder pages for bottom nav */}
            <Route path="profile" element={<AccountPage />} />

            {/* Admin pages — sidebar layout */}
            <Route element={<SellerLayout />}>
              <Route path="places" element={<PlaceListPage />} />
              <Route path="places/new" element={<PlaceForm />} />
              <Route path="places/:id/edit" element={<PlaceForm />} />
              <Route path="dishes" element={<DishListPage />} />
              <Route path="dishes/new" element={<DishForm />} />
              <Route path="dishes/:id/edit" element={<DishForm />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
