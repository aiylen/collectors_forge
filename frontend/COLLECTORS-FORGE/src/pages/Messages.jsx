import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

function timeAgo(d) {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(d).toLocaleDateString();
}

export default function Messages() {
  const { user } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [convoTab, setConvoTab] = useState("all"); // all | buy | sell
  const [activeUser, setActiveUser] = useState(null); // { userId, username }
  const [thread, setThread] = useState([]);
  const [loadingThread, setLoadingThread] = useState(false);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function loadConversations() {
    setLoadingConvos(true);
    try {
      const res = await api.get('/messages/conversations');
      setConversations(res.data);
    } catch {
      setError('Could not load conversations.');
    } finally {
      setLoadingConvos(false);
    }
  }

  useEffect(() => {
    loadConversations();
  }, []);

  async function openThread(convo) {
    setActiveUser({ userId: convo.userId, username: convo.username });
    setLoadingThread(true);
    try {
      const res = await api.get(`/messages/${convo.userId}`);
      setThread(res.data);
      loadConversations(); // refresh unread counts
    } catch {
      setError('Could not load this conversation.');
    } finally {
      setLoadingThread(false);
    }
  }

  async function handleReply(e) {
    e.preventDefault();
    if (!reply.trim() || !activeUser) return;

    setSending(true);
    try {
      await api.post('/messages', { recipientId: activeUser.userId, text: reply });
      setReply('');
      const res = await api.get(`/messages/${activeUser.userId}`);
      setThread(res.data);
    } catch {
      setError('Could not send message.');
    } finally {
      setSending(false);
    }
  }

  const filteredConversations = conversations.filter((c) => {
    if (convoTab === 'all') return true;
    return c.role === convoTab;
  });

  return (
    <div style={{ position: 'relative', zIndex: 2, padding: '3rem 1.5rem', minHeight: '80vh' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.6rem,4vw,2.5rem)',
            background: 'linear-gradient(135deg, #fff, var(--neon-cyan), var(--neon-pink))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '1.5rem',
          }}
        >
          Messages
        </h1>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <div className="row g-3">
          {/* CONVERSATION LIST */}
          <div className="col-md-4">
            <ul className="nav modal-tabs mb-2">
              <li className="nav-item">
                <button className={`nav-link ${convoTab === "all" ? "active" : ""}`} onClick={() => setConvoTab("all")}>All</button>
              </li>
              <li className="nav-item">
                <button className={`nav-link ${convoTab === "buy" ? "active" : ""}`} onClick={() => setConvoTab("buy")}>Buying</button>
              </li>
              <li className="nav-item">
                <button className={`nav-link ${convoTab === "sell" ? "active" : ""}`} onClick={() => setConvoTab("sell")}>Selling</button>
              </li>
            </ul>
            <div style={{ border: '1px solid rgba(0,245,255,0.2)', background: 'var(--dark-card)', minHeight: 400 }}>
              {loadingConvos ? (
                <p style={{ padding: '1rem', color: 'rgba(224,224,240,0.5)', fontSize: '0.85rem' }}>Loading…</p>
              ) : filteredConversations.length === 0 ? (
                <p style={{ padding: '1rem', color: 'rgba(224,224,240,0.5)', fontSize: '0.85rem' }}>
                  {convoTab === 'buy' && 'No conversations about items you\'re buying yet.'}
                  {convoTab === 'sell' && 'No one has messaged you about your listings yet.'}
                  {convoTab === 'all' && "No conversations yet. Message a seller from a shop listing to start one."}
                </p>
              ) : (
                filteredConversations.map((c) => (
                  <div
                    key={c.userId}
                    onClick={() => openThread(c)}
                    style={{
                      padding: '0.9rem 1rem',
                      borderBottom: '1px solid rgba(255,255,255,0.06)',
                      cursor: 'pointer',
                      background: activeUser?.userId === c.userId ? 'rgba(0,245,255,0.08)' : 'transparent',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ color: '#fff', fontSize: '0.9rem' }}>{c.username}</strong>
                      {c.unreadCount > 0 && (
                        <span style={{
                          background: 'var(--neon-pink)', color: '#000', fontSize: '0.65rem',
                          borderRadius: '50%', width: 18, height: 18, display: 'flex',
                          alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-tech)'
                        }}>
                          {c.unreadCount}
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'rgba(224,224,240,0.5)', margin: '0.2rem 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {c.lastMessage}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.2rem' }}>
                      <span style={{ fontSize: '0.65rem', color: 'rgba(224,224,240,0.3)', fontFamily: 'var(--font-mono)' }}>{timeAgo(c.lastAt)}</span>
                      {c.role !== 'general' && (
                        <span style={{
                          fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '1px',
                          color: c.role === 'sell' ? 'var(--neon-green)' : 'var(--neon-cyan)'
                        }}>
                          {c.role === 'sell' ? 'Selling' : 'Buying'}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* THREAD */}
          <div className="col-md-8">
            <div style={{ border: '1px solid rgba(255,45,120,0.2)', background: 'var(--dark-card)', minHeight: 400, display: 'flex', flexDirection: 'column' }}>
              {!activeUser ? (
                <p style={{ padding: '2rem', textAlign: 'center', color: 'rgba(224,224,240,0.4)' }}>
                  Select a conversation to view messages.
                </p>
              ) : (
                <>
                  <div style={{ padding: '0.9rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <strong style={{ color: 'var(--neon-cyan)' }}>{activeUser.username}</strong>
                  </div>

                  <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', maxHeight: 400 }}>
                    {loadingThread ? (
                      <p style={{ color: 'rgba(224,224,240,0.5)', fontSize: '0.85rem' }}>Loading…</p>
                    ) : (
                      thread.map((m) => {
                        const mine = m.sender._id === user?.id || m.sender.username === user?.username;
                        return (
                          <div key={m._id} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', marginBottom: '0.6rem' }}>
                            <div style={{
                              maxWidth: '75%',
                              background: mine ? 'rgba(0,245,255,0.12)' : 'rgba(255,255,255,0.06)',
                              border: `1px solid ${mine ? 'rgba(0,245,255,0.3)' : 'rgba(255,255,255,0.1)'}`,
                              padding: '0.6rem 0.9rem',
                              fontSize: '0.85rem',
                              color: '#e0e0f0',
                            }}>
                              {m.product && (
                                <div style={{ fontSize: '0.7rem', color: 'var(--neon-purple)', marginBottom: '0.3rem' }}>
                                  Re: {m.product.name}
                                </div>
                              )}
                              {m.text}
                              <div style={{ fontSize: '0.6rem', color: 'rgba(224,224,240,0.35)', marginTop: '0.3rem', fontFamily: 'var(--font-mono)' }}>
                                {timeAgo(m.createdAt)}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form onSubmit={handleReply} style={{ display: 'flex', gap: '0.5rem', padding: '0.8rem 1rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <input
                      type="text"
                      className="form-control form-control-neon w-100"
                      placeholder="Type a message..."
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                    />
                    <button type="submit" className="btn-primary-neon" style={{ clipPath: 'none', whiteSpace: 'nowrap' }} disabled={sending}>
                      {sending ? '...' : 'Send'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
