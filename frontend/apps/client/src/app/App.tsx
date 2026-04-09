import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import TourMapPage from '../pages/TourMapPage';
import CartPage from '../pages/CartPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public tourist routes */}
        <Route path="/" element={<Navigate to="/tour" replace />} />
        <Route path="explore" element={<Navigate to="/tour" replace />} />
        <Route path="tour" element={<TourMapPage />} />
        <Route path="cart" element={<CartPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
