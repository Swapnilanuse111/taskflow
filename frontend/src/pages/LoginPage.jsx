import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import AuthLayout from "../components/AuthLayout";
import ErrorMessage from "../components/ErrorMessage";
import PasswordField from "../components/PasswordField";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/errors";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/";

  const [values, setValues] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) =>
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!values.username.trim() || !values.password) {
      setError("Please enter your username and password.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await login({ username: values.username.trim(), password: values.password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to pick up where you left off."
      footer={<>New to TaskFlow? <Link to="/register">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className="form-stack auth-form" noValidate>
        <ErrorMessage message={error} />
        <div className="field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            value={values.username}
            onChange={handleChange}
            aria-invalid={Boolean(error && !values.username.trim())}
            placeholder="Enter your username"
            required
          />
        </div>
        <PasswordField
          id="password"
          name="password"
          label="Password"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
        />
        <button type="submit" className="btn btn-primary btn-block auth-submit" disabled={submitting}>
          {submitting && <span className="auth-spinner" aria-hidden="true" />}
          {submitting ? "Logging in…" : "Log in"}
        </button>
      </form>
    </AuthLayout>
  );
}
