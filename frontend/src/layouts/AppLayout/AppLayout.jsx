import { Outlet } from "react-router";
import Navbar from "./Navbar";

/**
 * Authenticated application shell with header, sidebar navigation, and main content outlet.
 */
const AppLayout = ({ onLogout }) => (
  <div className="app-shell">
    <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-5">
      <span className="font-semibold tracking-tight text-slate-800">
        PulseWorks
      </span>
      {onLogout && (
        <button
          type="button"
          onClick={onLogout}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
        >
          Logout
        </button>
      )}
    </header>

    <div className="mx-auto flex min-h-[calc(100vh-56px)] max-w-[1440px]">
      <Navbar />
      <main className="min-w-0 flex-1 p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  </div>
);

export default AppLayout;
