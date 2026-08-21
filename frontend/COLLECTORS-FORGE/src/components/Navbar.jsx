import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAvatar } from '../data/avatars';
import api from '../api/client';
import { FaUserCircle } from "react-icons/fa";

const PRIMARY_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Collectibles' },
  { to: '/shop', label: 'Shop' },
];

const MORE_LINKS = [
  { to: '/blog', label: 'Blog' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const avatar = getAvatar(user?.avatar);

  const [open, setOpen] = useState(false);       // mobile hamburger menu
  const [moreOpen, setMoreOpen] = useState(false); // desktop "More" dropdown
  const [unreadCount, setUnreadCount] = useState(0);
  const moreRef = useRef(null);

  // Close menus whenever the route changes
  useEffect(() => {
    setOpen(false);
    setMoreOpen(false);
  }, [location.pathname]);

  // Close the "More" dropdown when clicking outside it
  useEffect(() => {
    function onClickOutside(e) {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  // Poll unread message count so the inbox icon badge stays live
  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }

    async function loadUnread() {
      try {
        const res = await api.get('/messages/conversations');
        const total = res.data.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
        setUnreadCount(total);
      } catch {
        // silently ignore — badge just won't update this cycle
      }
    }

    loadUnread();
    const interval = setInterval(loadUnread, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated, location.pathname]);

  function isActive(path) {
    return location.pathname === path ? 'active' : '';
  }

  const isOnMoreLink = MORE_LINKS.some((l) => l.to === location.pathname);

  function handleLogout() {
    logout();
    setOpen(false);
    navigate('/');
  }

  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <Link className="site-nav-brand" to="/">COLLECTORS FORGE</Link>

        <button
          className={`site-nav-burger ${open ? 'open' : ''}`}
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* PRIMARY — always visible on desktop, folded into the mobile menu below */}
        <nav className={`site-nav-links ${open ? 'open' : ''}`}>
          {PRIMARY_LINKS.map((l) => (
            <Link key={l.to} className={isActive(l.to)} to={l.to}>{l.label}</Link>
          ))}
          {isAdmin && <Link className={isActive('/admin')} to="/admin">Admin</Link>}

          {/* MORE dropdown — desktop only trigger; on mobile these links render inline below it */}
          <div className="site-nav-more" ref={moreRef}>
            <button
              type="button"
              className={`site-nav-more-btn ${isOnMoreLink ? 'active' : ''}`}
              onClick={() => setMoreOpen((o) => !o)}
              aria-expanded={moreOpen}
            >
              More <span className={`caret ${moreOpen ? 'up' : ''}`}>▾</span>
            </button>
            <div className={`site-nav-more-menu ${moreOpen ? 'open' : ''}`}>
              {MORE_LINKS.map((l) => (
                <Link key={l.to} className={isActive(l.to)} to={l.to} onClick={() => setMoreOpen(false)}>
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="site-nav-auth">
            {isAuthenticated && (
              <Link className={`site-nav-inbox ${isActive('/messages')}`} to="/messages" aria-label="Messages" title="Messages">
                <span className="site-nav-inbox-icon">
                  📧
                  {unreadCount > 0 && <span className="site-nav-inbox-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
                </span>
                <span className="site-nav-inbox-label">Messages</span>
              </Link>
            )}
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="site-nav-profile">
                  {avatar ? (
                    <span
                      className="site-nav-avatar"
                      style={{ background: avatar.color + '33', borderColor: avatar.color }}
                    >
                      {avatar.emoji}
                    </span>
                  ) : (
                    <i className="fas fa-user"></i>
                  )}
                  Profile
                </Link>
                <button className="site-nav-logout" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
                  <Link className="site-nav-login" to="/login">
                  <i className="fas fa-user"></i>
                  <span>LOGIN/REGISTER</span>
                   </Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
