/** Parse "YYYY-MM-DD" as a local date (avoids the UTC off-by-one-day bug). */
function parseLocalDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatDate(isoDate) {
  if (!isoDate) return "No due date";
  return parseLocalDate(isoDate).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function isOverdue(task) {
  if (!task.due_date || task.status === "completed") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return parseLocalDate(task.due_date) < today;
}

export function getCompletionPercent({ total, completed }) {
  return total === 0 ? 0 : Math.round((completed / total) * 100);
}
