import { useState } from "react";
import { ArrowRight, Box, CheckCircle2, LockKeyhole, Mail, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export default function LoginPage() {
  const [email, setEmail] = useState("alex@example.com");
  const [password, setPassword] = useState("swiftparcel");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { customer, login } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  if (customer) return <Navigate to="/my-parcels" replace />;


  async function handleSubmit(event) {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const { response, data } = await apiRequest(
        "/api/v1/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email, password }),
        }
      );

      if (!response.ok) {
        throw new Error(data.message || "Login failed. Please try again.");
      }

      const user = data.customer;
      const token = data.token;

      if (!user || !token) {
        throw new Error("Invalid login response from server.");
      }

      login(user, token, user.role);

      navigate(user.role === "agent" ? "/agent" : "/my-parcels");
    } catch (err) {
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }


  return (
    <section className="login-layout">
      <div className="login-story">
        <div className="story-kicker"><span /> YOUR DELIVERY, IN GOOD HANDS</div>
        <h1>Every parcel has<br />a <em>destination.</em><br />We get it there.</h1>
        <p className="story-description">Book, follow and manage your deliveries in one calm, simple place. From your door to theirs.</p>
        <div className="story-stats">
          <div><strong>98.6%</strong><span>On-time delivery</span></div>
          <div><strong>24/7</strong><span>Parcel visibility</span></div>
          <div><strong>120+</strong><span>Delivery hubs</span></div>
        </div>
        <div className="route-illustration" aria-hidden="true">
          <div className="route-line" />
          <span className="route-pin start-pin"><Box size={18} /></span>
          <span className="route-pin end-pin"><PackageCheck size={18} /></span>
          <div className="route-note"><Truck size={16} /> Your parcel is on its way</div>
        </div>
      </div>

      <div className="login-form-wrap">
        <div className="login-card">
          <div className="form-icon"><ShieldCheck size={22} /></div>
          <span className="eyebrow">WELCOME TO SWIFTPARCEL</span>
          <h2>Good to see you.</h2>
          <p className="form-intro">Sign in to manage your deliveries and keep every journey on track.</p>

          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="email">Email address</label>
            <div className="input-wrap"><Mail size={17} /><input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
            <div className="label-row"><label htmlFor="password">Password</label><span className="muted-small">Demo sign-in</span></div>
            <div className="input-wrap"><LockKeyhole size={17} /><input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" /><button type="button" className="show-password" onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</button></div>
            {error && <p className="form-error">{error}</p>}
            <button className="primary-button full-button" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="demo-note"><CheckCircle2 size={16} /><span><strong>Exam demo:</strong> any email/password works. Use an email containing <code>agent</code> to preview the agent role.</span></div>
        </div>
        <div className="login-assurance"><ShieldCheck size={15} /> Your information is protected and secure</div>
      </div>
    </section>
  );
}
