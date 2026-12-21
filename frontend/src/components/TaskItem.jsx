import { formatDate, isOverdue } from "../utils/formatters";
import { CheckIcon, EditIcon, TrashIcon } from "./Icons";
import PriorityBadge from "./PriorityBadge";
import StatusBadge from "./StatusBadge";

/** One row in the task list. Parent decides what toggle/edit/delete do. */
export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const completed = task.status === "completed";
  const overdue = isOverdue(task);

  return (
    <li className={`task-item${completed ? " task-item-done" : ""}`}>
      <button
        type="button"
        className={`check-btn${completed ? " check-btn-checked" : ""}`}
        onClick={() => onToggle(task)}
        aria-label={completed ? "Mark as pending" : "Mark as completed"}
        title={completed ? "Mark as pending" : "Mark as completed"}
      >
        {completed && <CheckIcon size={14} strokeWidth={3} />}
      </button>

      <div className="task-main">
        <p className="task-title">{task.title}</p>
        {task.description && <p className="task-description">{task.description}</p>}
      </div>

      <div className="task-meta">
        <PriorityBadge priority={task.priority} />
        <StatusBadge status={task.status} />
        <span className={`task-due${overdue ? " task-due-overdue" : ""}`}>
          {overdue ? "Overdue · " : ""}
          {formatDate(task.due_date)}
        </span>
      </div>

      <div className="task-actions">
        <button type="button" className="icon-btn" aria-label={`Edit ${task.title}`} onClick={() => onEdit(task)}>
          <EditIcon />
        </button>
        <button type="button" className="icon-btn icon-btn-danger" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task)}>
          <TrashIcon />
        </button>
      </div>
    </li>
  );
}
