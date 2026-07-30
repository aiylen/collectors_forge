import { Link } from "react-router-dom";

export default function LoginToast({ show, message = "Please login to continue.", onClose }) {
  if (!show) return null;

  return (
    <div className="login-toast" role="alert">
      <span className="login-toast-icon">🔒</span>
      <span className="login-toast-msg">{message}</span>
      <Link to="/login" className="login-toast-btn" onClick={onClose}>
        Login
      </Link>
      <button className="login-toast-close" onClick={onClose} aria-label="Dismiss">
        ✕
      </button>
    </div>
  );
}
