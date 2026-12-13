import { Link, useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const navLinkClass = (path) =>
    `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
      pathname === path
        ? "bg-slate-900/5 text-slate-900 font-semibold"
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-900/[0.04]"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-slate-50/85 backdrop-blur-xl border-b border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
      <nav className="max-w-6xl mx-auto px-6 h-16 flex justify-between items-center">
        {/* Brand / Logo */}
        <Link
          to={token ? "/dashboard" : "/"}
          className="flex items-center gap-3 group"
        >
          <div className="relative p-[2px] rounded-xl bg-gradient-to-br from-[#2563eb] via-indigo-400 to-slate-300 shadow-[0_4px_14px_rgba(37,99,235,0.22)] transition-transform duration-200 group-hover:scale-105">
            <img
              src="/logo.jpg"
              alt="GovTapp logo"
              className="w-8 h-8 rounded-[10px] object-cover bg-white block"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
          </div>
          <div className="leading-none">
            <span className="block text-[17px] font-bold tracking-tight text-slate-900">
              GovTapp
            </span>
            <span className="block text-[10px] font-medium tracking-wide text-slate-500 mt-0.5">
              Tender Intelligence
            </span>
          </div>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {token ? (
            <>
              <Link to="/dashboard" className={navLinkClass("/dashboard")}>
                Dashboard
              </Link>
              <Link to="/categories" className={navLinkClass("/categories")}>
                Categories
              </Link>
              <Link to="/webhooks" className={navLinkClass("/webhooks")}>
                Webhooks
              </Link>
              <div className="h-4 w-px bg-slate-200 mx-1.5 hidden sm:block" />
              <button
                onClick={handleLogout}
                className="ml-1 px-3.5 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 border border-slate-200/80 hover:border-red-200 transition cursor-pointer"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={navLinkClass("/login")}>
                Sign In
              </Link>
              <Link
                to="/signup"
                className="ml-1 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold px-4 py-2 rounded-lg transition shadow-[0_2px_8px_rgba(37,99,235,0.25)] hover:-translate-y-px"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
