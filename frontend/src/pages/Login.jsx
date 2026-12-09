
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Layers, Eye, EyeOff, ArrowRight,
  Sun, Moon, ShieldCheck, Package,
  BarChart3, ShoppingCart
} from "lucide-react";
import { useTheme } from "../theme/ThemeContext";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();

  const [tab, setTab] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("Admin");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { theme, setTheme } = useTheme();
  const dark = theme === "dark";

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please fill all required fields.");
      return;
    }

    if (tab === "signup") {
      if (!fullName.trim()) {
        setError("Please enter your full name.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    // Existing prototype authentication
    localStorage.setItem("inventra_auth", "true");
    localStorage.setItem("inventra_role", role);

    navigate("/dashboard", { replace: true });
  };

  const features = [
    {
      icon: Package,
      title: "Inventory management",
      description: "Monitor products and stock availability."
    },
    {
      icon: ShoppingCart,
      title: "Integrated commerce",
      description: "Manage carts, checkout and customer orders."
    },
    {
      icon: BarChart3,
      title: "Business intelligence",
      description: "Understand inventory movements and sales."
    }
  ];

  return (
    <div className={`in-login ${dark ? "in-login-dark" : ""}`}>
      <button
        type="button"
        className="in-theme"
        onClick={() => setTheme(dark ? "light" : "dark")}
        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      >
        {dark ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <div className="in-login-shell">

        <section className="in-brand-panel">
          <div className="in-brand">
            <div className="in-logo">
              <Layers size={26} />
            </div>
            <div>
              <strong>InventraNexus</strong>
              <small>Inventory & Commerce</small>
            </div>
          </div>

          <div className="in-brand-content">
            <span className="in-eyebrow">
              INVENTORY INTELLIGENCE
            </span>

            <h1>
              Smarter inventory.
              <br />
              <span>Better decisions.</span>
            </h1>

            <p>
              Manage your inventory, suppliers and commerce
              operations from one connected platform.
            </p>

            <div className="in-features">
              {features.map(({ icon: Icon, title, description }) => (
                <div className="in-feature" key={title}>
                  <div className="in-feature-icon">
                    <Icon size={21} />
                  </div>
                  <div>
                    <strong>{title}</strong>
                    <small>{description}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <small className="in-brand-footer">
            InventraNexus · Inventory & Commerce System
          </small>
        </section>

        <section className="in-form-panel">
          <div className="in-form-card">

            <span className="in-eyebrow">GET STARTED</span>

            <h2>
              {tab === "login" ? "Welcome back" : "Create an account"}
            </h2>

            <p className="in-muted">
              {tab === "login"
                ? "Sign in to access your inventory dashboard."
                : "Enter your details to explore the demo."}
            </p>

            <div className="in-tabs">
              {["login", "signup"].map((item) => (
                <button
                  type="button"
                  key={item}
                  className={tab === item ? "active" : ""}
                  onClick={() => {
                    setTab(item);
                    setError("");
                  }}
                >
                  {item === "login" ? "Sign In" : "Sign Up"}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit}>

              {tab === "signup" && (
                <div className="in-field">
                  <label htmlFor="fullName">Full name</label>
                  <input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                  />
                </div>
              )}

              <div className="in-field">
                <label htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="in-field">
                <label htmlFor="password">Password</label>
                <div className="in-password">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete={
                      tab === "login"
                        ? "current-password"
                        : "new-password"
                    }
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {tab === "signup" && (
                <div className="in-field">
                  <label htmlFor="confirmPassword">
                    Confirm password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    required
                  />
                </div>
              )}

              <div className="in-field">
                <label htmlFor="role">Access role</label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option>Admin</option>
                  <option>Manager</option>
                  <option>Staff</option>
                </select>
              </div>

              {error && (
                <div className="in-error" role="alert">
                  {error}
                </div>
              )}

              <button className="in-submit" type="submit">
                {tab === "login" ? "Sign In" : "Create Demo Account"}
                <ArrowRight size={18} />
              </button>

            </form>

            <div className="in-demo-note">
  <ShieldCheck size={19} />
  <span>Demo access · Use sample credentials</span>
</div>

          </div>
        </section>

      </div>
    </div>
  );
};

export default Login;
