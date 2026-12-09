import { Link } from "react-router";

/**
 * Main workspace overview page shown inside AppLayout.
 */
const Dashboard = () => (
  <section className="min-w-0">
    <div className="mb-6">
      <p className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
        Overview
      </p>
      <h1 className="text-2xl font-semibold text-[#203f68]">Dashboard</h1>
      <p className="mt-1.5 text-sm text-slate-600">Manage users and tasks.</p>
    </div>

    <div className="grid gap-4 sm:grid-cols-3">
      <Link
        to="/tasks"
        className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      >
        <h2 className="text-base font-semibold text-[#203f68]">Tasks</h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          Create, filter, and track workspace tasks.
        </p>
      </Link>

      <Link
        to="/workspaces"
        className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      >
        <h2 className="text-base font-semibold text-[#203f68]">Workspaces</h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          Create shared workspaces and invite team members.
        </p>
      </Link>

      <Link
        to="/user"
        className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      >
        <h2 className="text-base font-semibold text-[#203f68]">Users</h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          View, add, and manage workspace members.
        </p>
      </Link>
    </div>
  </section>
);

export default Dashboard;
