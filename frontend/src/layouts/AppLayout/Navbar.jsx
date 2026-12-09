import { NavLink } from "react-router";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/tasks", label: "Tasks" },
  { to: "/workspaces", label: "Workspaces" },
  { to: "/user", label: "Users" },
];

/**
 * Sidebar navigation for authenticated application routes.
 */
const Navbar = () => (
  <nav
    aria-label="Main navigation"
    className="w-44 shrink-0 border-r border-slate-200 bg-slate-100 p-3 max-sm:w-28 max-sm:p-2"
  >
    <div className="flex flex-col gap-2">
      {links.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) =>
            `rounded-md px-3 py-2.5 text-sm font-medium transition ${
              isActive
                ? "bg-[#203f68] text-white shadow-sm"
                : "text-slate-700 hover:bg-white"
            }`
          }
        >
          {label}
        </NavLink>
      ))}
    </div>
  </nav>
);

export default Navbar;
