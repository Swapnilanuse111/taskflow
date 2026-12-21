import { NavLink } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import BrandMark from "./BrandMark";
import { DashboardIcon, LogoutIcon, TasksIcon } from "./Icons";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: DashboardIcon, end: true },
  { to: "/tasks", label: "Tasks", icon: TasksIcon },
];

export default function Sidebar({ open }) {
  const { user, logout } = useAuth();

  return (
    <aside className={`sidebar${open ? " sidebar-open" : ""}`}>
      <div className="sidebar-brand">
        <BrandMark />
        <span className="brand-copy">
          <strong>TaskFlow</strong>
          <span>PERSONAL WORKSPACE</span>
        </span>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {NAV_ITEMS.map(({ to, label, icon: NavIcon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-link${isActive ? " nav-link-active" : ""}`}
          >
            <NavIcon />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-chip">
          <span className="avatar">{user?.username?.[0]?.toUpperCase()}</span>
          <div className="user-chip-text">
            <p className="user-name">{user?.username}</p>
            <p className="user-email">{user?.email}</p>
          </div>
        </div>
        <button type="button" className="nav-link nav-link-button" onClick={logout}>
          <LogoutIcon />
          Log out
        </button>
      </div>
    </aside>
  );
}
