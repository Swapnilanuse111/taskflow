import BrandMark from "./BrandMark";

/** Split-screen brand and form frame shared by the authentication routes. */
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <section className="auth-story" aria-label="About TaskFlow">
        <div className="auth-story-inner">
          <div className="auth-brand">
            <BrandMark />
            <span>TaskFlow</span>
          </div>

          <div className="auth-story-copy">
            <h2>Make every day <span>count.</span></h2>
            <p>Organize your work, stay focused and turn your goals into meaningful progress.</p>
          </div>
        </div>
      </section>

      <main className="auth-form-side">
        <div className="auth-form-shell">
          <div className="auth-form-heading">
            <h1>{title}</h1>
            <p className="auth-subtitle">{subtitle}</p>
          </div>
          {children}
          <p className="auth-footer">{footer}</p>
          <p className="auth-form-note"><span /> Your work is private and securely synced.</p>
        </div>
      </main>
    </div>
  );
}
