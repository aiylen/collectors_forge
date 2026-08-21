import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AVATARS, getAvatar } from '../data/avatars';
import api from '../api/client';

const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'unspecified', label: 'Prefer not to say' },
];

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState(user?.username || '');
  const [gender, setGender] = useState(user?.gender || 'unspecified');
  const [avatarId, setAvatarId] = useState(user?.avatar || '');
  const [avatarFilter, setAvatarFilter] = useState(user?.gender && user.gender !== 'unspecified' ? user.gender : 'all');

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const previewAvatar = getAvatar(avatarId);

  const visibleAvatars = AVATARS.filter((a) => avatarFilter === 'all' || a.gender === avatarFilter);

  async function handleSave(e) {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!username.trim()) {
      setError('Username cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.put('/auth/profile', { username, gender, avatar: avatarId });
      updateUser(res.data.user);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <div style={{ position: 'relative', zIndex: 2, padding: '3rem 1.5rem', minHeight: '80vh' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.6rem,4vw,2.5rem)',
            background: 'linear-gradient(135deg, #fff, var(--neon-cyan), var(--neon-pink))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '0.3rem',
          }}
        >
          My Profile
        </h1>
        <p style={{ color: 'rgba(224,224,240,0.5)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          {user?.email}
        </p>

        {/* CURRENT AVATAR PREVIEW */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <div
            style={{
              width: 72, height: 72, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2.2rem',
              background: previewAvatar ? previewAvatar.color + '22' : 'rgba(255,255,255,0.06)',
              border: `2px solid ${previewAvatar ? previewAvatar.color : 'rgba(255,255,255,0.15)'}`,
            }}
          >
            {previewAvatar ? previewAvatar.emoji : '🧑'}
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-tech)', color: '#fff', fontSize: '1.1rem' }}>{username || user?.username}</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(224,224,240,0.5)', textTransform: 'capitalize' }}>
              {GENDER_OPTIONS.find((g) => g.value === gender)?.label}
            </div>
          </div>
        </div>

        {message && <div className="alert alert-success py-2">{message}</div>}
        {error && <div className="alert alert-danger py-2">{error}</div>}

        <form onSubmit={handleSave} style={{ border: '1px solid rgba(0,245,255,0.2)', background: 'var(--dark-card)', padding: '1.5rem' }}>
          <div className="mb-3">
            <label className="form-label-neon">Username</label>
            <input
              className="form-control form-control-neon w-100"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label-neon">Gender</label>
            <div className="d-flex gap-2 flex-wrap">
              {GENDER_OPTIONS.map((g) => (
                <button
                  key={g.value}
                  type="button"
                  className="btn-outline-neon"
                  style={{
                    clipPath: 'none',
                    padding: '0.4rem 1rem',
                    fontSize: '0.75rem',
                    borderColor: gender === g.value ? 'var(--neon-cyan)' : undefined,
                    color: gender === g.value ? 'var(--neon-cyan)' : undefined,
                  }}
                  onClick={() => {
                    setGender(g.value);
                    if (g.value !== 'unspecified') setAvatarFilter(g.value);
                  }}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label-neon">Choose Your Avatar</label>
            <div className="d-flex gap-2 mb-2 flex-wrap">
              {['all', 'male', 'female', 'unspecified'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setAvatarFilter(f)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: avatarFilter === f ? 'var(--neon-pink)' : 'rgba(224,224,240,0.5)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.7rem',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    cursor: 'pointer',
                  }}
                >
                  {f === 'unspecified' ? 'Other' : f}
                </button>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(56px, 1fr))', gap: '0.6rem' }}>
              {visibleAvatars.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAvatarId(a.id)}
                  style={{
                    width: 56, height: 56, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.6rem',
                    background: a.color + (avatarId === a.id ? '33' : '15'),
                    border: `2px solid ${avatarId === a.id ? a.color : 'transparent'}`,
                    cursor: 'pointer',
                  }}
                  aria-label={`Avatar ${a.id}`}
                >
                  {a.emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="d-flex gap-2 mt-3">
            <button type="submit" className="btn-primary-neon" style={{ clipPath: 'none' }} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" className="btn-outline-neon" style={{ clipPath: 'none' }} onClick={handleLogout}>
              <i className="fas fa-right-from-bracket me-1"></i> Logout
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
