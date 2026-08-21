import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function FloatingMessageButton() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);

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

  // Don't show the floating bubble while already on the Messages page itself
  if (!isAuthenticated || location.pathname === '/messages') return null;

  return (
    <button
      className="floating-msg-btn"
      onClick={() => navigate('/messages')}
      aria-label="Messages"
      title="Messages"
    >
      📧
      {unreadCount > 0 && <span className="floating-msg-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
    </button>
  );
}
