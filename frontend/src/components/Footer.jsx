import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <Link className="brand" to="/">
          <img
            className="brand-emblem"
            src="/images/henna-shope-logo2.png"
            alt="The Henna Shope logo"
          />
          <span>
            The Henna Shope
            <small>THE ART OF NATURAL HENNA</small>
          </span>
        </Link>
        <p>Rooted in nature. Made for your moments.</p>
      </div>

      <div>
        <b>Explore</b>
        <Link to="/products">Shop all</Link>
        <Link to="/story">Our story</Link>
        <Link to="/contact">Contact us</Link>
      </div>

      <div>
        <b>Customer</b>
        <Link to="/cart">Your bag</Link>
        <Link to="/login">Sign in</Link>
        <Link to="/register">Create account</Link>
      </div>

      <div>
        <b>Follow along</b>
        <a
          href="https://www.instagram.com/the__hennashope?dmpr=MWdzYzAxMXdjdGdkZg=="
          target="_blank"
          rel="noreferrer"
        >
          <Instagram size={15} /> Instagram
        </a>
        <Link to="/contact">
          <MessageCircle size={15} /> WhatsApp
        </Link>
      </div>

      <div className="copyright">
        <span>© 2026 The Henna Shope. All rights reserved.</span>
        <span>Made with ♥</span>
      </div>
    </footer>
  );
}
