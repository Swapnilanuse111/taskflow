import BrandMark from "./BrandMark";

/** Centered brand and form frame shared by the authentication routes. */
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="auth-page">
      <section className="auth-card" aria-label="TaskFlow account">
        <div className="auth-brand">
          <BrandMark />
          <span>TaskFlow</span>
        </div>

        <div className="auth-form-heading">
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
        </div>

        {children}
        <p className="auth-footer">{footer}</p>
      </section>
    </main>
  );
}
