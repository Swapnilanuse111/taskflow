import { useState } from "react";

import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../utils/constants";
import { getErrorMessage, getFieldErrors } from "../utils/errors";
import Modal from "./Modal";

const TITLE_MAX_LENGTH = 200;

function buildInitialValues(task) {
  return {
    title: task?.title ?? "",
    description: task?.description ?? "",
    priority: task?.priority ?? "medium",
    status: task?.status ?? "pending",
    due_date: task?.due_date ?? "",
  };
}

/**
 * Create / edit modal. Pass `task` to edit, omit it to create.
 * `onSubmit(values)` must return a promise; if it rejects, the error is shown here.
 */
export default function TaskForm({ task, onSubmit, onClose }) {
  const isEditing = Boolean(task);
  const [values, setValues] = useState(() => buildInitialValues(task));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const validate = () => {
    const found = {};
    const title = values.title.trim();
    if (!title) found.title = "Title is required.";
    else if (title.length > TITLE_MAX_LENGTH)
      found.title = `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`;
    return found;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const clientErrors = validate();
    setErrors(clientErrors);
    setFormError("");
    if (Object.keys(clientErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        ...values,
        title: values.title.trim(),
        due_date: values.due_date || null,
      });
    } catch (err) {
      const serverErrors = getFieldErrors(err);
      setErrors(serverErrors);
      if (Object.keys(serverErrors).length === 0) setFormError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <Modal title={isEditing ? "Edit task" : "New task"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="modal-body form-stack">
          {formError && <div className="alert alert-error" role="alert">{formError}</div>}
          {errors.non_field_errors && (
            <div className="alert alert-error" role="alert">{errors.non_field_errors}</div>
          )}

          <div className="field">
            <label htmlFor="task-title">Title</label>
            <input
              id="task-title"
              name="title"
              type="text"
              value={values.title}
              onChange={handleChange}
              placeholder="e.g. Prepare sprint review"
              maxLength={TITLE_MAX_LENGTH + 20}
              autoFocus
              aria-invalid={Boolean(errors.title)}
            />
            {errors.title && <p className="field-error">{errors.title}</p>}
          </div>

          <div className="field">
            <label htmlFor="task-description">Description (optional)</label>
            <textarea
              id="task-description"
              name="description"
              rows={3}
              value={values.description}
              onChange={handleChange}
              placeholder="Add more detail…"
            />
            {errors.description && <p className="field-error">{errors.description}</p>}
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="task-priority">Priority</label>
              <select id="task-priority" name="priority" value={values.priority} onChange={handleChange}>
                {PRIORITY_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              {errors.priority && <p className="field-error">{errors.priority}</p>}
            </div>

            <div className="field">
              <label htmlFor="task-status">Status</label>
              <select id="task-status" name="status" value={values.status} onChange={handleChange}>
                {STATUS_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              {errors.status && <p className="field-error">{errors.status}</p>}
            </div>
          </div>

          <div className="field">
            <label htmlFor="task-due-date">Due date (optional)</label>
            <input
              id="task-due-date"
              name="due_date"
              type="date"
              value={values.due_date}
              onChange={handleChange}
            />
            {errors.due_date && <p className="field-error">{errors.due_date}</p>}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Saving…" : isEditing ? "Save changes" : "Create task"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
