import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './store/AppContext';
import { ToastProvider } from './components/ui/Toast';
import Layout from './components/layout/Layout';

import Home from './components/customer/Home';
import ProductList from './components/customer/ProductList';
import ProductDetails from './components/customer/ProductDetails';
import ProductSearch from './components/customer/ProductSearch';
import ShoppingCart from './components/customer/ShoppingCart';
import CheckoutPipeline from './components/customer/Checkout';
import OrderTracking from './components/customer/OrderTracking';
import Wishlist from './components/customer/Wishlist';
import PaymentCallback from './components/customer/PaymentCallback';

import Dashboard from './components/admin/Dashboard';
import Inventory from './components/admin/Inventory';
import OrderManager from './components/admin/OrderManager';
import ProductManager from './components/admin/ProductManager';
import Report from './components/admin/Reports';
import CustomerManager from './components/admin/CustomerManager';
import Subscribers from './components/admin/Subscribers';

import Auth from './components/shared/Auth';
import GoogleCallback from './components/shared/GoogleCallback';
import ScrollToTop from './components/shared/ScrollToTop';

const AdminRoute = ({ children }) => {
  const { user } = useApp();
  if (!user || user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

const App = () => {
  return (
    <AppProvider>
      <ToastProvider>
        <Router>
          <ScrollToTop />
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<ProductList />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/search" element={<ProductSearch />} />
              <Route path="/cart" element={<ShoppingCart />} />
              <Route path="/checkout" element={<CheckoutPipeline />} />
              <Route path="/payment/callback" element={<PaymentCallback />} />
              <Route path="/track" element={<OrderTracking />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/login" element={<Auth />} />
              <Route path="/auth/google/callback" element={<GoogleCallback />} />

              <Route path="/admin/dashboard" element={<AdminRoute><Dashboard /></AdminRoute>} />
              <Route path="/admin/inventory" element={<AdminRoute><Inventory /></AdminRoute>} />
              <Route path="/admin/orders" element={<AdminRoute><OrderManager /></AdminRoute>} />
              <Route path="/admin/products" element={<AdminRoute><ProductManager /></AdminRoute>} />
              <Route path="/admin/reports" element={<AdminRoute><Report /></AdminRoute>} />
              <Route path="/admin/customers" element={<AdminRoute><CustomerManager /></AdminRoute>} />
              <Route path="/admin/subscribers" element={<AdminRoute><Subscribers /></AdminRoute>} />
            </Routes>
          </Layout>
        </Router>
      </ToastProvider>
    </AppProvider>
  );
};

export default App;
