import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await register(username, email, password);
      setSuccess("Registration successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed. Please try again.");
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
          Join The Forge
        </h5>

        {error && <div className="alert alert-danger py-2">{error}</div>}
        {success && <div className="alert alert-success py-2">{success}</div>}

        <div className="mb-3">
          <label className="form-label-neon">Username</label>
          <input
            type="text"
            className="form-control form-control-neon"
            placeholder="YourCollectorHandle"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label-neon">Email</label>
          <input
            type="email"
            className="form-control form-control-neon"
            placeholder="your@email.com"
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
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </div>

        <button
          type="submit"
          className="btn-primary-neon w-100"
          style={{ clipPath: "none", borderRadius: 0 }}
          disabled={loading}
        >
          {loading ? "Creating Account..." : "Join The Forge"}
        </button>

        <p
          className="mt-3 mb-0 text-center"
          style={{ fontSize: "0.8rem", color: "rgba(224,224,240,0.6)" }}
        >
          Already a collector?{" "}
          <Link to="/login" style={{ color: "var(--neon-cyan)" }}>
            Login here
          </Link>
        </p>
      </form>
    </div>
  );
}
