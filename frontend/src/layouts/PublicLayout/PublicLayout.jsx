import { Outlet } from "react-router";

/**
 * Public layout shell used for unauthenticated pages such as login.
 */
const PublicLayout = () => (
  <div className="public-shell flex flex-col">
    <header className="flex h-14 items-center border-b border-stone-200 bg-[#fffdf8]/90 px-5 backdrop-blur-sm">
      <span className="font-semibold tracking-tight text-[#292524]">
        PulseWorks
      </span>
    </header>

    <main className="flex flex-1 items-center justify-center p-4 sm:p-6">
      <Outlet />
    </main>
  </div>
);

export default PublicLayout;
