export default function Toast({ show, message, icon = "✅", tone = "success", onClose }) {
  if (!show) return null;

  return (
    <div className={`app-toast app-toast-${tone}`} role="alert">
      <span className="app-toast-icon">{icon}</span>
      <span className="app-toast-msg">{message}</span>
      <button className="app-toast-close" onClick={onClose} aria-label="Dismiss">
        ✕
      </button>
    </div>
  );
}
