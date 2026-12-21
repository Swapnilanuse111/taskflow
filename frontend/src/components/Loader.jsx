export default function Loader({ label = "Loading…", fullScreen = false }) {
  return (
    <div className={fullScreen ? "loader loader-fullscreen" : "loader"} role="status">
      <span className="spinner" />
      <span className="loader-label">{label}</span>
    </div>
  );
}
