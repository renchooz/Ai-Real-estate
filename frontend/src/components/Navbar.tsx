import { Link, NavLink } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-md text-sm font-medium transition ${
    isActive ? "bg-brand-100 text-brand-800" : "text-slate-600 hover:bg-slate-100"
  }`;

export function Navbar() {
  const { user, logout, accessToken } = useAuthStore();

  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-semibold text-brand-800 text-lg">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white text-sm">
            HS
          </span>
          HomeScope
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/" className={linkClass} end>
            Home
          </NavLink>
          <NavLink to="/properties" className={linkClass}>
            Listings
          </NavLink>
          {user && (
            <NavLink to="/dashboard" className={linkClass}>
              Dashboard
            </NavLink>
          )}
          {user?.role === "admin" && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="text-xs text-slate-500 hidden sm:inline truncate max-w-[140px]">
                {user.email}
              </span>
              <button
                type="button"
                onClick={() => {
                  const rt = useAuthStore.getState().refreshToken;
                  fetch("/api/auth/logout", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
                    },
                    body: JSON.stringify({ refreshToken: rt }),
                  }).finally(() => logout());
                }}
                className="text-sm px-3 py-2 rounded-md border border-slate-200 hover:bg-slate-50"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="text-sm px-4 py-2 rounded-md bg-brand-600 text-white hover:bg-brand-700"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
