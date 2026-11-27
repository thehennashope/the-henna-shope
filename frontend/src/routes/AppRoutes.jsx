import React, { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedAdminRoute from './ProtectedAdminRoute';
import ProtectedUserRoute from './ProtectedUserRoute';
import LoadingSpinner from '../components/LoadingSpinner';

// Public pages (route-level code splitting)
const Home = lazy(() => import('../pages/Home/Home'));
const Products = lazy(() => import('../pages/Products/Products'));
const Story = lazy(() => import('../pages/Story/Story'));
const Contact = lazy(() => import('../pages/Contact/Contact'));
const Cart = lazy(() => import('../pages/Cart/Cart'));
const Checkout = lazy(() => import('../pages/Checkout/Checkout'));
const Login = lazy(() => import('../pages/Auth/Login'));
const Register = lazy(() => import('../pages/Auth/Register'));
const VerifyEmail = lazy(() => import('../pages/Auth/VerifyEmail'));
const ForgotPassword = lazy(() => import('../pages/Auth/ForgotPassword'));
const NotFound = lazy(() => import('../pages/NotFound/NotFound'));

// Admin pages (loaded only when visiting /admin*)
const AdminLogin = lazy(() => import('../pages/Admin/AdminLogin/AdminLogin'));
const AdminResetPassword = lazy(() => import('../pages/Admin/AdminResetPassword/AdminResetPassword'));
const Dashboard = lazy(() => import('../pages/Admin/Dashboard/Dashboard'));
const AdminProducts = lazy(() => import('../pages/Admin/Products/AdminProducts'));
const AdminProductForm = lazy(() => import('../pages/Admin/Products/AdminProductForm'));
const AdminProductDetail = lazy(() => import('../pages/Admin/Products/AdminProductDetail'));
const AdminCategories = lazy(() => import('../pages/Admin/Categories/AdminCategories'));
const AdminCategoryDetail = lazy(() => import('../pages/Admin/Categories/AdminCategoryDetail'));
const AdminUsers = lazy(() => import('../pages/Admin/Users/AdminUsers'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen message="Loading page..." />}>
      <Routes>
        {/* Public Storefront Routes */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/story" element={<Story />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/cart"
            element={
              <ProtectedUserRoute>
                <Cart />
              </ProtectedUserRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedUserRoute>
                <Checkout />
              </ProtectedUserRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Customer Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/signup" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Admin Login & Password Reset */}
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/reset-password/:token" element={<AdminResetPassword />} />

        {/* Protected Admin Dashboard Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminLayout />
            </ProtectedAdminRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<AdminProductForm />} />
          <Route path="products/:id" element={<AdminProductDetail />} />
          <Route path="products/:id/edit" element={<AdminProductForm />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="categories/:id" element={<AdminCategoryDetail />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
