import { Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, LogOut, Cpu } from "lucide-react";

export default function Layout({ user, setUser }: { user: any, setUser: any }) {
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-800">
      {/* Sidebar - Intel Style (Technical, Blue/Gray) */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col shadow-xl z-10">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <Cpu size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">INTEL<span className="font-light text-blue-400">SYS</span></h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-500">Personal Data Core</p>
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2">
          <Link
            to="/"
            className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${
              location.pathname === "/" 
                ? "bg-blue-600/10 text-blue-400 border border-blue-500/20" 
                : "hover:bg-slate-800 hover:text-white"
            }`}
          >
            <LayoutDashboard size={18} />
            <span className="font-medium text-sm">Overview</span>
          </Link>
          <Link
            to="/connect"
            className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${
              location.pathname === "/connect" 
                ? "bg-blue-600/10 text-blue-400 border border-blue-500/20" 
                : "hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Users size={18} />
            <span className="font-medium text-sm">Connect</span>
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-4 py-3 mb-2 bg-slate-800/50 rounded-md">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white">
              {user.email.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-white truncate">{user.email}</p>
              <p className="text-[10px] text-slate-500">Authenticated User</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative bg-slate-100">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>
        <div className="p-6 md:p-10 max-w-6xl mx-auto relative z-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
