export default function StatCard({ label, value, tone = "primary", icon, detail }) {
  return (
    <div className={`stat-card stat-card-${tone}`} role="group" aria-label={`${label}: ${value}. ${detail}`}>
      <div className={`stat-icon stat-icon-${tone}`}>{icon}</div>
      <div className="stat-copy">
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
        <p className="stat-detail">{detail}</p>
      </div>
    </div>
  );
}
