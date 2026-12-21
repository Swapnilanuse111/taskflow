import { useCallback, useEffect, useRef, useState } from "react";

import * as taskService from "../api/taskService";
import { getErrorMessage } from "../utils/errors";

/**
 * Loads tasks for the given filters and exposes create/update/delete/toggle.
 * After every change we re-fetch so the list always matches the server
 * (and the active search/filters).
 */
export function useTasks({ search = "", status = "", priority = "" } = {}) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const latestRequest = useRef(0);

  const fetchTasks = useCallback(
    async ({ silent = false } = {}) => {
      const requestId = ++latestRequest.current;
      if (!silent) setLoading(true);
      setError("");
      try {
        const data = await taskService.getTasks({ search, status, priority });
        // Ignore responses from outdated requests (fast typing, quick filter changes).
        if (requestId === latestRequest.current) setTasks(data);
      } catch (err) {
        if (requestId === latestRequest.current) setError(getErrorMessage(err));
      } finally {
        if (requestId === latestRequest.current) setLoading(false);
      }
    },
    [search, status, priority]
  );

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Wrap a service call so it refreshes the list when it succeeds.
  const mutate = (serviceCall) => async (...args) => {
    const result = await serviceCall(...args);
    await fetchTasks({ silent: true });
    return result;
  };

  return {
    tasks,
    loading,
    error,
    refetch: fetchTasks,
    createTask: mutate(taskService.createTask),
    updateTask: mutate(taskService.updateTask),
    deleteTask: mutate(taskService.deleteTask),
    toggleTask: mutate(taskService.toggleTask),
  };
}
