import client from "./client";

export const register = (payload) =>
  client.post("/auth/register/", payload).then((res) => res.data);

export const login = (payload) =>
  client.post("/auth/login/", payload).then((res) => res.data);

export const logout = () => client.post("/auth/logout/");

export const getCurrentUser = () =>
  client.get("/auth/me/").then((res) => res.data);
