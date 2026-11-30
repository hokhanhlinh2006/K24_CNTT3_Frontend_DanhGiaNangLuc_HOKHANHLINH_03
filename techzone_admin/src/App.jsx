import { Link, Navigate, Route, Routes } from 'react-router-dom';
import ProductsPage from './pages/ProductsPage.jsx';
import ProductFormPage from './pages/ProductFormPage.jsx';
import { ToastProvider, Toast } from './context/ToastContext.jsx';

export default function App() {
  return (
    <ToastProvider>
      <div className="app-shell">
        <header className="topbar">
          <Link className="brand" to="/products" aria-label="TechZone Admin - Sản phẩm">
            TechZone Admin
          </Link>
        </header>
        <main className="main-content">
          <Routes>
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/new" element={<ProductFormPage />} />
            <Route path="/products/:id/edit" element={<ProductFormPage />} />
            <Route path="*" element={<Navigate to="/products" replace />} />
          </Routes>
        </main>
        <Toast />
      </div>
    </ToastProvider>
  );
}
