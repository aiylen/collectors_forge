import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(email, password);
      navigate(user.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "80vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "3rem 1rem",
        position: "relative",
        zIndex: 2,
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: "100%",
          maxWidth: 420,
          background: "var(--dark-card)",
          border: "1px solid rgba(0,245,255,0.25)",
          boxShadow: "0 0 40px rgba(0,245,255,0.08)",
          padding: "2rem",
        }}
      >
        <h5
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "1.3rem",
            marginBottom: "1.5rem",
            background: "linear-gradient(90deg, var(--neon-cyan), var(--neon-pink))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Access The Forge
        </h5>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <div className="mb-3">
          <label className="form-label-neon">Email</label>
          <input
            type="email"
            className="form-control form-control-neon"
            placeholder="collector@forge.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label-neon">Password</label>
          <input
            type="password"
            className="form-control form-control-neon"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="btn-primary-neon w-100"
          style={{ clipPath: "none", borderRadius: 0 }}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login to Forge"}
        </button>

        <p
          className="mt-3 mb-0 text-center"
          style={{ fontSize: "0.8rem", color: "rgba(224,224,240,0.6)" }}
        >
          New collector?{" "}
          <Link to="/register" style={{ color: "var(--neon-cyan)" }}>
            Register here
          </Link>
        </p>
      </form>
    </div>
  );
}
