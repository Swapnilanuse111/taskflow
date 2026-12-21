import { PRIORITY_LABELS } from "../utils/constants";

export default function PriorityBadge({ priority }) {
  return (
    <span className={`badge badge-priority-${priority}`}>
      <span className="badge-dot" />
      {PRIORITY_LABELS[priority] ?? priority}
    </span>
  );
}
