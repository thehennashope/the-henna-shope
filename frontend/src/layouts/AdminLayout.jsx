import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { Toast } from '../components/FeedbackWidgets';

export default function AdminLayout() {
  const navigate = useNavigate();
  const { adminUser, logoutAdmin } = useAuth();
  const { notice } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function handleLogout() {
    logoutAdmin();
    navigate('/admin', { replace: true });
  }

  const navItems = [
    { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/categories', label: 'Categories', icon: FolderTree },
    { to: '/admin/users', label: 'Users', icon: Users },
  ];

  return (
    <div className="admin-shell">
      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-top">
          <Link to="/admin/dashboard" className="admin-brand" onClick={() => setSidebarOpen(false)}>
            <span className="admin-brand-icon">
              <img
                src="/images/henna-shope-logo2.png"
                alt="The Henna Shope logo"
                className="admin-brand-logo"
              />
            </span>
            <div>
              <strong>The Henna Shope</strong>
              <small>Admin Console</small>
            </div>
          </Link>

          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                isActive ? 'admin-nav-link active' : 'admin-nav-link'
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <Link
            to="/"
            className="admin-nav-link"
            onClick={() => setSidebarOpen(false)}
          >
            <ExternalLink size={18} />
            <span>View Storefront</span>
          </Link>

          <button
            type="button"
            className="admin-nav-link admin-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="admin-main-wrap">
        <header className="admin-header">
          <div className="admin-header-left">
            <button
              type="button"
              className="admin-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <span className="admin-header-eyebrow">STORE MANAGEMENT</span>
              <h1 className="admin-header-title">Dashboard</h1>
            </div>
          </div>

          <div className="admin-header-right">
            <div className="admin-user-pill">
              <span className="admin-user-avatar">
                {adminUser?.name?.trim()?.charAt(0) || 'A'}
              </span>
              <div className="admin-user-meta">
                <strong>{adminUser?.name || 'Admin'}</strong>
                <small>{adminUser?.email || ''}</small>
              </div>
            </div>
            <button
              type="button"
              className="button outline admin-header-logout"
              onClick={handleLogout}
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="admin-main-content">
          <Outlet />
        </main>
      </div>

      <Toast message={notice} />
    </div>
  );
}
