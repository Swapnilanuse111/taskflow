import { ClipboardIcon } from "./Icons";

export default function EmptyState({ title, description, action, compact = false }) {
  return (
    <div className={`empty-state${compact ? " empty-state-compact" : ""}`}>
      <div className="empty-state-icon">
        <ClipboardIcon size={28} />
      </div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
