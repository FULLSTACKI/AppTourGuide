import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ExplorationMapPage from '../pages/ExplorationMapPage';
import TourMapPage from '../pages/TourMapPage';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from '../components/admin/ProtectedRoute';
import LoginPage from '../pages/admin/LoginPage';
import AdminLayout from '../components/admin/AdminLayout';
import PlaceListPage from '../pages/admin/PlaceListPage';
import PlaceForm from '../pages/admin/PlaceForm';
import DishListPage from '../pages/admin/DishListPage';
import DishForm from '../pages/admin/DishForm';
import MenuItemListPage from '../pages/admin/MenuItemListPage';
import MenuItemForm from '../pages/admin/MenuItemForm';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public tourist routes */}
          <Route path="/" element={<Navigate to="/explore" replace />} />
          <Route path="explore" element={<ExplorationMapPage />} />
          <Route path="tour" element={<TourMapPage />} />

          {/* Admin auth */}
          <Route path="admin/login" element={<LoginPage />} />

          {/* Protected admin routes */}
          <Route path="admin" element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="places" replace />} />
              <Route path="places" element={<PlaceListPage />} />
              <Route path="places/new" element={<PlaceForm />} />
              <Route path="places/:id/edit" element={<PlaceForm />} />
              <Route path="dishes" element={<DishListPage />} />
              <Route path="dishes/new" element={<DishForm />} />
              <Route path="dishes/:id/edit" element={<DishForm />} />
              <Route path="menu-items" element={<MenuItemListPage />} />
              <Route path="menu-items/new" element={<MenuItemForm />} />
              <Route path="menu-items/:id/edit" element={<MenuItemForm />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
