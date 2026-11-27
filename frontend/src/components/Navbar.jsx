import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ChangePasswordModal from './ChangePasswordModal';

export default function Navbar() {
  const navigate = useNavigate();
  const { customerUser, logoutCustomer } = useAuth();
  const { count, clearCart } = useCart();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  function handleCartClick() {
    setMobileOpen(false);
    setProfileMenuOpen(false);
    if (!customerUser) {
      navigate('/login');
      return;
    }
    navigate('/cart');
  }

  async function handleCustomerLogout() {
    const result = await Swal.fire({
      title: 'Leaving so soon?',
      text: 'Are you sure you want to log out of your account?',
      icon: 'question',
      iconColor: '#294b38',
      showCancelButton: true,
      confirmButtonText: 'Yes, log out',
      cancelButtonText: 'Stay logged in',
      reverseButtons: true,
      background: '#fffdf7',
      color: '#294b38',
      width: '360px',
      padding: '1.25rem',
      confirmButtonColor: '#294b38',
      cancelButtonColor: '#b8a98a',
      customClass: {
        popup: 'henna-swal-popup',
        title: 'henna-swal-title',
        confirmButton: 'henna-swal-confirm',
        cancelButton: 'henna-swal-cancel',
      },
    });

    if (result.isConfirmed) {
      logoutCustomer();
      clearCart();
      setProfileMenuOpen(false);
      setMobileOpen(false);
      navigate('/');

      Swal.fire({
        title: 'Logged out!',
        text: 'We hope to see you again soon.',
        icon: 'success',
        iconColor: '#294b38',
        background: '#fffdf7',
        color: '#294b38',
        width: '340px',
        padding: '1.1rem',
        confirmButtonColor: '#294b38',
        confirmButtonText: 'Lovely!',
      });
    }
  }

  return (
    <header className="header">
      <Link
        className="brand"
        to="/"
        onClick={() => {
          setMobileOpen(false);
          setProfileMenuOpen(false);
        }}
      >
        <img
          className="brand-emblem"
          src="/images/henna-shope-logo2.png"
          alt="The Henna Shope logo"
        />
        <span>
          The Henna
          <span className="brand-amp"> </span>
          Shope
          <small>THE ART OF NATURAL HENNA</small>
        </span>
      </Link>

      <nav className="nav" aria-label="Main navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          Home
        </NavLink>
        <NavLink
          to="/products"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          Shop all
        </NavLink>
        <NavLink
          to="/story"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          Our story
        </NavLink>
        <NavLink
          to="/contact"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          Contact
        </NavLink>
      </nav>

      <div className="header-actions">
        <button
          type="button"
          className="icon-btn search-trigger"
          onClick={() => navigate('/products')}
          aria-label="Search products"
        >
          <Search />
        </button>

        <button
          type="button"
          className="bag-btn"
          onClick={handleCartClick}
          aria-label={`Shopping bag with ${count} items`}
        >
          <ShoppingBag size={19} />
          <span>Bag</span>
          <b>{count}</b>
        </button>

        {customerUser ? (
          <div className="profile-menu-wrapper">
            <button
              type="button"
              className="profile-avatar"
              title={customerUser.name || 'My profile'}
              aria-label={`Profile of ${customerUser.name || 'customer'}`}
              aria-expanded={profileMenuOpen}
              onClick={() => setProfileMenuOpen((open) => !open)}
            >
              {customerUser.name?.trim()?.charAt(0) || 'U'}
            </button>

            {profileMenuOpen && (
              <div className="profile-dropdown">
                <div className="profile-dropdown-head">
                  <strong>{customerUser.name}</strong>
                  <span>{customerUser.email}</span>
                </div>
                <Link
                  to="/cart"
                  className="profile-dropdown-link"
                  onClick={() => setProfileMenuOpen(false)}
                >
                  My Bag ({count})
                </Link>
                <button
                  type="button"
                  className="profile-dropdown-link"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setChangePasswordOpen(true);
                  }}
                >
                  Change Password
                </button>
                <button
                  type="button"
                  className="profile-dropdown-logout"
                  onClick={handleCustomerLogout}
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="customer-auth-actions">
            <Link to="/login" className="button outline nav-auth-btn">
              Sign in
            </Link>
            <Link to="/register" className="button dark nav-auth-btn">
              Sign up
            </Link>
          </div>
        )}

        <button
          type="button"
          className="icon-btn mobile-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-menu">
          <NavLink
            to="/"
            end
            className="mobile-menu-link"
            onClick={() => setMobileOpen(false)}
          >
            Home
          </NavLink>
          <NavLink
            to="/products"
            className="mobile-menu-link"
            onClick={() => setMobileOpen(false)}
          >
            Shop all
          </NavLink>
          <NavLink
            to="/story"
            className="mobile-menu-link"
            onClick={() => setMobileOpen(false)}
          >
            Our story
          </NavLink>
          <NavLink
            to="/contact"
            className="mobile-menu-link"
            onClick={() => setMobileOpen(false)}
          >
            Contact
          </NavLink>

          <div className="mobile-menu-account">
            {customerUser ? (
              <>
                <div className="mobile-menu-user">
                  <span className="mobile-menu-avatar">
                    {customerUser.name?.trim()?.charAt(0) || 'U'}
                  </span>
                  <div>
                    <strong>{customerUser.name}</strong>
                    <small>{customerUser.email}</small>
                  </div>
                </div>
                <button
                  className="button outline"
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setChangePasswordOpen(true);
                  }}
                >
                  Change Password
                </button>
                <button
                  className="button outline"
                  type="button"
                  onClick={handleCustomerLogout}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  className="button outline"
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign in
                </Link>
                <Link
                  className="button dark"
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      <ChangePasswordModal
        isOpen={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
      />
    </header>
  );
}
