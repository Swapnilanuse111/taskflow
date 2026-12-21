import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import Loader from "./Loader";

/** Login/register pages: logged-in users are redirected to the dashboard. */
export default function GuestRoute() {
  const { user, initializing } = useAuth();

  if (initializing) return <Loader fullScreen label="Checking your session…" />;
  if (user) return <Navigate to="/" replace />;
  return <Outlet />;
}
