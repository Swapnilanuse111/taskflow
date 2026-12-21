import { useState } from "react";

import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import FilterBar from "../components/FilterBar";
import { PlusIcon } from "../components/Icons";
import Loader from "../components/Loader";
import TaskForm from "../components/TaskForm";
import TaskItem from "../components/TaskItem";
import { useDebounce } from "../hooks/useDebounce";
import { useTasks } from "../hooks/useTasks";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../utils/errors";

const EMPTY_FILTERS = { search: "", status: "", priority: "" };

export default function TasksPage() {
  const toast = useToast();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  // `null` = closed, `{}` = creating, a task object = editing.
  const [formTask, setFormTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

  // Wait until the user stops typing before hitting the API.
  const debouncedSearch = useDebounce(filters.search);
  const { tasks, loading, error, refetch, createTask, updateTask, deleteTask, toggleTask } =
    useTasks({ ...filters, search: debouncedSearch });

  const hasActiveFilters = Boolean(filters.search || filters.status || filters.priority);

  const handleFilterChange = (name, value) =>
    setFilters((current) => ({ ...current, [name]: value }));

  const handleSave = async (values) => {
    if (formTask?.id) {
      await updateTask(formTask.id, values);
      toast.success("Task updated.");
    } else {
      await createTask(values);
      toast.success("Task created.");
    }
    setFormTask(null);
  };

  const handleToggle = async (task) => {
    try {
      const updated = await toggleTask(task.id);
      toast.success(updated.status === "completed" ? "Task completed." : "Task marked as pending.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteTask(taskToDelete.id);
      toast.success("Task deleted.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setTaskToDelete(null);
    }
  };

  const newTaskButton = (
    <button type="button" className="btn btn-primary" onClick={() => setFormTask({})}>
      <PlusIcon size={16} /> New task
    </button>
  );

  const renderTasks = () => {
    if (loading) return <Loader label="Loading tasks…" />;
    if (error) return <ErrorMessage message={error} onRetry={refetch} />;
    if (tasks.length === 0) {
      return hasActiveFilters ? (
        <EmptyState
          title="No matching tasks"
          description="Try a different search term or clear your filters."
          action={
            <button type="button" className="btn btn-secondary" onClick={() => setFilters(EMPTY_FILTERS)}>
              Clear filters
            </button>
          }
        />
      ) : (
        <EmptyState
          title="No tasks yet"
          description="Create your first task to get started."
          action={newTaskButton}
        />
      );
    }
    return (
      <ul className="task-list">
        {tasks.map((task) => (
          <TaskItem key={task.id} task={task} onToggle={handleToggle} onEdit={setFormTask} onDelete={setTaskToDelete} />
        ))}
      </ul>
    );
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Tasks<span className="welcome-period">.</span></h1>
          <p className="page-subtitle">Keep the important things moving forward.</p>
        </div>
        {newTaskButton}
      </div>

      <section className="panel tasks-workspace">
        <FilterBar
          {...filters}
          onChange={handleFilterChange}
          onClear={() => setFilters(EMPTY_FILTERS)}
          hasActiveFilters={hasActiveFilters}
        />
        <div className="tasks-results">
          <span>{loading ? "Loading tasks…" : `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`}</span>
          {hasActiveFilters && <span className="results-filtered">Filtered results</span>}
        </div>
        {renderTasks()}
      </section>

      {formTask && (
        <TaskForm task={formTask.id ? formTask : null} onSubmit={handleSave} onClose={() => setFormTask(null)} />
      )}

      {taskToDelete && (
        <ConfirmDialog
          title="Delete task"
          message={`Are you sure you want to delete "${taskToDelete.title}"? This cannot be undone.`}
          onConfirm={handleConfirmDelete}
          onCancel={() => setTaskToDelete(null)}
        />
      )}
    </>
  );
}
