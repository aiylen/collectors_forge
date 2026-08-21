import { useState } from 'react';
import Toast from './Toast';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', tone: 'success' });

  function handleSubmit(e) {
    e.preventDefault();

    const trimmed = email.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);

    if (!isValidEmail) {
      setToast({ show: true, message: 'Please enter a valid email address.', tone: 'info' });
      return;
    }

    setToast({ show: true, message: "You're subscribed! Watch your inbox for drops and price alerts.", tone: 'success' });
    setEmail('');
  }

  return (
    <section className="newsletter-section" data-aos="fade-up">
      <div className="container">
        <span className="section-tag">📬 Stay Ahead</span>
        <h2 className="section-title mt-2">Join The Forge Newsletter</h2>
        <p className="mt-3" style={{ color: 'rgba(224,224,240,0.6)', maxWidth: 500, margin: '0.5rem auto 0', fontSize: '0.9rem' }}>
          Price alerts, new arrivals, exclusive drops &amp; collector tips — delivered to your inbox weekly.
        </p>
        <form className="newsletter-input-wrap" onSubmit={handleSubmit}>
          <input
            type="email"
            className="newsletter-input"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" className="newsletter-btn">Subscribe</button>
        </form>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'rgba(224,224,240,0.3)', marginTop: '0.8rem' }}>
          No spam. Unsubscribe anytime.
        </p>
      </div>

      <Toast
        show={toast.show}
        message={toast.message}
        icon={toast.tone === 'success' ? '✅' : 'ℹ️'}
        tone={toast.tone}
        onClose={() => setToast((t) => ({ ...t, show: false }))}
      />
    </section>
  );
}
