import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { MenuIcon } from "./Icons";
import Sidebar from "./Sidebar";

/** App shell for logged-in pages: sidebar (drawer on mobile) + page content. */
export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the mobile drawer after navigating.
  useEffect(() => setSidebarOpen(false), [pathname]);

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} />
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="app-main">
        <header className="topbar">
          <button
            type="button"
            className="icon-btn"
            aria-label="Open navigation menu"
            onClick={() => setSidebarOpen(true)}
          >
            <MenuIcon size={22} />
          </button>
          <span className="topbar-title">TaskFlow</span>
        </header>

        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
