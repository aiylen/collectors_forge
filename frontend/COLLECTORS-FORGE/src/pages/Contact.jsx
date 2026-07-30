import { useState } from 'react';
import Newsletter from '../components/Newsletter';
import LoginToast from '../components/LoginToast';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const EMPTY_FORM = { name: '', email: '', subject: '', message: '' };

export default function Contact() {
  const { isAuthenticated } = useAuth();

  const [form, setForm] = useState(EMPTY_FORM);
  const [showLoginToast, setShowLoginToast] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  function handleChange(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: '', text: '' });

    if (!isAuthenticated) {
      setShowLoginToast(true);
      return;
    }

    if (!form.name || !form.email || !form.subject || !form.message) {
      setStatus({ type: 'error', text: 'Please fill in all fields.' });
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/contact', form);
      setStatus({ type: 'success', text: "Message sent! We'll get back to you within 24 hours." });
      setForm(EMPTY_FORM);
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.response?.data?.message || 'Could not send your message. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* PAGE HEADER */}
      <div style={{
        padding: '5rem 1.5rem 3rem',
        textAlign: 'center',
        background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(255,45,120,0.1) 0%, transparent 70%)',
        position: 'relative', zIndex: 2
      }}>
        <span className="section-tag">📬 Get In Touch</span>
        <h1 className="section-title" style={{ fontSize: 'clamp(2rem,6vw,4rem)' }}>Contact Us</h1>
        <div className="section-line" style={{ background: 'linear-gradient(90deg,var(--neon-pink),var(--neon-purple))' }}></div>
        <p className="mt-3" style={{ color: 'rgba(224,224,240,0.6)', maxWidth: 520, margin: '1rem auto 0' }}>
          Have a question, want to sell, or just want to talk collectibles? We&apos;re here for it.
        </p>
      </div>
      <hr className="neon-divider" />

      <section style={{ padding: '5rem 1.5rem', position: 'relative', zIndex: 2 }}>
        <div className="container">
          <div className="row g-4 justify-content-center">
            {/* Contact Form */}
            <div className="col-lg-7" data-aos="fade-right">
              <form
                onSubmit={handleSubmit}
                style={{
                  background: 'var(--dark-card)',
                  border: '1px solid rgba(0,245,255,0.2)',
                  padding: '2rem'
                }}
              >
                <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--neon-cyan)', marginBottom: '1.5rem', fontSize: '1.2rem' }}>
                  Send A Message
                </h3>

                {!isAuthenticated && (
                  <div className="alert alert-warning py-2" style={{ fontSize: '0.85rem' }}>
                    🔒 You need to be logged in to send a message.
                  </div>
                )}

                {status.text && (
                  <div className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-danger'} py-2`} style={{ fontSize: '0.85rem' }}>
                    {status.text}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label-neon">Your Name</label>
                  <input
                    type="text"
                    className="form-control form-control-neon w-100"
                    placeholder="CollectorHandle"
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label-neon">Email Address</label>
                  <input
                    type="email"
                    className="form-control form-control-neon w-100"
                    placeholder="your@email.com"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label-neon">Subject</label>
                  <input
                    type="text"
                    className="form-control form-control-neon w-100"
                    placeholder="About a collectible..."
                    value={form.subject}
                    onChange={(e) => handleChange('subject', e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label-neon">Message</label>
                  <textarea
                    className="form-control form-control-neon w-100"
                    rows="5"
                    placeholder="Tell us what's on your mind..."
                    style={{ resize: 'none' }}
                    value={form.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                  ></textarea>
                </div>
                <button type="submit" className="btn-primary-neon" style={{ clipPath: 'none', width: '100%' }} disabled={submitting}>
                  <i className="fas fa-paper-plane me-2"></i> {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>

            {/* Contact Info */}
            <div className="col-lg-4" data-aos="fade-left">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                {[
                  { icon: '📍', label: 'Location', value: 'Pakistan · Worldwide Shipping' },
                  { icon: '📧', label: 'Email', value: 'forge@collectorsforge.com' },
                  { icon: '💬', label: 'Discord', value: 'discord.gg/collectorsforge' },
                  { icon: '📸', label: 'Instagram', value: '@collectorsforge' },
                  { icon: '🕐', label: 'Response Time', value: 'Within 24 hours' },
                ].map((info, i) => (
                  <div key={i} className="pillar" data-aos="fade-up" data-aos-delay={i * 80}>
                    <span className="p-icon">{info.icon}</span>
                    <h5>{info.label}</h5>
                    <p>{info.value}</p>
                  </div>
                ))}

                <div style={{
                  background: 'var(--dark-card)',
                  border: '1px solid rgba(180,0,255,0.25)',
                  padding: '1.4rem',
                  marginTop: '0.5rem'
                }}>
                  <h5 style={{ fontFamily: 'var(--font-tech)', fontSize: '0.75rem', letterSpacing: 2, color: 'var(--neon-purple)', textTransform: 'uppercase', marginBottom: '0.8rem' }}>
                    Follow Us
                  </h5>
                  <div className="social-icons">
                    <a href="#"><i className="fab fa-instagram"></i></a>
                    <a href="#"><i className="fab fa-twitter"></i></a>
                    <a href="#"><i className="fab fa-discord"></i></a>
                    <a href="#"><i className="fab fa-youtube"></i></a>
                    <a href="#"><i className="fab fa-facebook"></i></a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <hr className="neon-divider" />

      <Newsletter />

      <LoginToast
        show={showLoginToast}
        message="Please login first to send a message."
        onClose={() => setShowLoginToast(false)}
      />
    </>
  );
}
