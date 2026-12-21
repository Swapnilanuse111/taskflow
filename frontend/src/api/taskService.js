import client from "./client";

/** Drop empty filter values so they are not sent as `?status=`. */
const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value));

export const getTasks = (filters) =>
  client.get("/tasks/", { params: cleanParams(filters) }).then((res) => res.data);

export const getTaskStats = () =>
  client.get("/tasks/stats/").then((res) => res.data);

export const createTask = (payload) =>
  client.post("/tasks/", payload).then((res) => res.data);

export const updateTask = (id, payload) =>
  client.patch(`/tasks/${id}/`, payload).then((res) => res.data);

export const deleteTask = (id) => client.delete(`/tasks/${id}/`);

export const toggleTask = (id) =>
  client.patch(`/tasks/${id}/toggle/`).then((res) => res.data);
