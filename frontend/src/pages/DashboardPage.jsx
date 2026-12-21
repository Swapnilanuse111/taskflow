import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import * as taskService from "../api/taskService";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import {
  CalendarIcon,
  CheckIcon,
  ClipboardIcon,
  ClockIcon,
  PlusIcon,
  TasksIcon,
} from "../components/Icons";
import Loader from "../components/Loader";
import PriorityBadge from "../components/PriorityBadge";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import TaskForm from "../components/TaskForm";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../utils/errors";
import { formatDate, getCompletionPercent, isOverdue } from "../utils/formatters";

const UPCOMING_TASK_COUNT = 4;
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
const TaskDistributionChart = lazy(() =>
  import("../components/DashboardCharts").then((charts) => ({ default: charts.TaskDistributionChart }))
);

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function normalizeTaskList(payload) {
  const records = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.results)
      ? payload.results
      : null;
  if (!records || records.some((task) => !task || typeof task !== "object" || typeof task.status !== "string")) {
    throw new Error("The tasks API returned an invalid task list.");
  }
  return records;
}

function normalizeTaskStats(payload) {
  const statKeys = ["total", "completed", "in_progress", "pending"];
  if (
    !payload
    || typeof payload !== "object"
    || statKeys.some((key) => !Number.isInteger(payload[key]) || payload[key] < 0)
    || payload.total !== payload.completed + payload.in_progress + payload.pending
  ) {
    throw new Error("The task statistics API returned invalid counts.");
  }
  return payload;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function getFirstName(user) {
  const username = user?.username?.trim() ?? "";
  const nameSource = user?.first_name?.trim()
    || (username.includes("@") ? username.split("@")[0] : username)
    || user?.email?.split("@")[0]
    || "";
  const firstName = nameSource.split(/[@._\s-]+/).find(Boolean);
  return firstName ? `${firstName[0].toLocaleUpperCase()}${firstName.slice(1)}` : "there";
}

export default function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creatingTask, setCreatingTask] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [statsData, tasksData] = await Promise.all([
        taskService.getTaskStats(),
        taskService.getTasks(),
      ]);
      setStats(normalizeTaskStats(statsData));
      setTasks(normalizeTaskList(tasksData));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const completionPercent = stats ? getCompletionPercent(stats) : 0;
  const overdueTasks = tasks.filter(isOverdue);
  const today = dateKey(new Date());
  const upcomingTasks = tasks
    .filter((task) => task.status !== "completed" && task.due_date && task.due_date >= today)
    .sort((a, b) => a.due_date.localeCompare(b.due_date))
    .slice(0, UPCOMING_TASK_COUNT);
  const priorityTasks = tasks
    .filter((task) => task.status !== "completed" && task.priority !== "low")
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
    .slice(0, UPCOMING_TASK_COUNT);
  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at))
    .slice(0, UPCOMING_TASK_COUNT);
  const firstName = getFirstName(user);

  const handleCreateTask = async (values) => {
    await taskService.createTask(values);
    toast.success("Task created.");
    setCreatingTask(false);
    await loadDashboard();
  };

  return (
    <>
      <header className="dashboard-welcome">
        <div>
          <h1>{getGreeting()}, {firstName}<span className="welcome-period">.</span></h1>
          <p className="page-subtitle">A little progress each day adds up to remarkable things.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setCreatingTask(true)}>
          <PlusIcon size={17} /> New task
        </button>
      </header>

      {loading && <Loader label="Loading your workspace…" />}
      {!loading && error && <ErrorMessage message={error} onRetry={loadDashboard} />}

      {!loading && !error && stats && (
        <>
          <section className="stat-grid" aria-label="Task statistics">
            <StatCard label="Total tasks" value={stats.total} tone="primary" icon={<ClipboardIcon />} detail="Across your workspace" />
            <StatCard label="Completed" value={stats.completed} tone="success" icon={<CheckIcon />} detail={`${completionPercent}% of all tasks`} />
            <StatCard label="Pending" value={stats.pending} tone="info" icon={<TasksIcon />} detail="Ready when you are" />
            <StatCard label="Overdue" value={overdueTasks.length} tone="danger" icon={<ClockIcon />} detail={overdueTasks.length ? "Needs your attention" : "You're all caught up"} />
          </section>
          <div className="dashboard-primary-grid">
            <section className="panel deadlines-panel">
              <div className="panel-heading">
                <h2>Upcoming deadlines</h2>
                <CalendarIcon className="panel-heading-icon" size={19} />
              </div>
              {upcomingTasks.length ? (
                <ul className="compact-task-list">
                  {upcomingTasks.map((task) => (
                    <li className="compact-task" key={task.id}>
                      <span className="deadline-marker" />
                      <div className="compact-task-content">
                        <p className="compact-task-title">{task.title}</p>
                        <p className="compact-task-meta">Due {formatDate(task.due_date)}</p>
                      </div>
                      <PriorityBadge priority={task.priority} />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title="Clear horizon"
                  description="No upcoming deadlines. Enjoy the breathing room."
                  compact
                />
              )}
              <Link to="/tasks" className="panel-footer-link">View all tasks <span aria-hidden="true">→</span></Link>
            </section>
            <Suspense fallback={(
              <section className="panel dashboard-chart-panel distribution-panel" aria-busy="true">
                <div className="panel-heading"><h2>Task distribution</h2></div>
                <p className="chart-empty-note">Loading chart…</p>
              </section>
            )}>
              <TaskDistributionChart stats={stats} />
            </Suspense>
          </div>

          <div className="dashboard-secondary-grid">
            <section className="panel priority-panel">
              <div className="panel-heading">
                <h2>Priority tasks</h2>
                <Link to="/tasks" className="text-link">View all <span aria-hidden="true">→</span></Link>
              </div>
              {priorityTasks.length ? (
                <ul className="priority-task-list">
                  {priorityTasks.map((task) => (
                    <li className="priority-task" key={task.id}>
                      <span className={`priority-indicator priority-indicator-${task.priority}`} />
                      <div className="compact-task-content">
                        <p className="compact-task-title">{task.title}</p>
                        <p className="compact-task-meta">{task.due_date ? `Due ${formatDate(task.due_date)}` : "No due date"}</p>
                      </div>
                      <PriorityBadge priority={task.priority} />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState title="Nothing urgent" description="Your high-priority work will show up here." compact />
              )}
            </section>

            <section className="panel activity-panel">
              <div className="panel-heading">
                <h2>Recent activity</h2>
              </div>
              {recentTasks.length ? (
                <ul className="activity-list">
                  {recentTasks.map((task) => (
                    <li className="activity-item" key={task.id}>
                      <span className={`activity-icon${task.status === "completed" ? " activity-icon-done" : ""}`}>
                        {task.status === "completed" ? <CheckIcon size={14} /> : <TasksIcon size={14} />}
                      </span>
                      <div className="compact-task-content">
                        <p className="compact-task-title">{task.title}</p>
                        <p className="compact-task-meta">
                          {task.status === "completed" ? "Completed" : "Updated"} ·{" "}
                          {new Date(task.updated_at || task.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                        </p>
                      </div>
                      <StatusBadge status={task.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title="A fresh start"
                  description="Create a task and your latest activity will appear here."
                  compact
                  action={<button type="button" className="btn btn-secondary btn-sm" onClick={() => setCreatingTask(true)}>Create a task</button>}
                />
              )}
            </section>
          </div>
        </>
      )}

      {creatingTask && (
        <TaskForm task={null} onSubmit={handleCreateTask} onClose={() => setCreatingTask(false)} />
      )}
    </>
  );
}
