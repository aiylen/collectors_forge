import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="row gy-4">
          <div className="col-lg-5">
            <div className="footer-brand">COLLECTORS FORGE</div>
            <div className="footer-tagline">Where Legends Unite</div>
            <p style={{ fontSize: '0.85rem', color: 'rgba(224,224,240,0.5)', lineHeight: 1.7 }}>
              A real marketplace and community for collectors — buy, sell, and connect over rare finds across every category.
            </p>
          </div>
          <div className="col-6 col-lg-3">
            <div className="footer-links">
              <h6>Explore</h6>
              <Link to="/">Home</Link>
              <Link to="/products">Collectibles</Link>
              <Link to="/shop">Shop</Link>
              <Link to="/blog">Blog</Link>
              <Link to="/leaderboard">Rankings</Link>
            </div>
          </div>
          <div className="col-6 col-lg-2">
            <div className="footer-links">
              <h6>Account</h6>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
              <Link to="/profile">Profile</Link>
              <Link to="/shop">Sell on Forge</Link>
            </div>
          </div>
          <div className="col-6 col-lg-2">
            <div className="footer-links">
              <h6>Company</h6>
              <Link to="/about">About Us</Link>
              <Link to="/contact">Contact</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Collectors Forge · All rights reserved</span>
          <span>Built with ❤️ for collectors, by collectors · 3 Years Strong</span>
        </div>
      </div>
    </footer>
  );
}
