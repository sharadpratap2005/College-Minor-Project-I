import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { ClipboardCheck, LayoutDashboard, LogOut, Menu, Plus, X } from "lucide-react";
import Logo from "../components/Logo";
import { useAuth } from "../hooks/useAuth";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/quality", label: "Quality checker", icon: ClipboardCheck },
];

const TITLES = { "/dashboard": "Dashboard", "/quality": "Quality checker" };

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const title = TITLES[pathname] || "Resume builder";
  const isBuilder = pathname.startsWith("/builder");
  const initials = user.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  const signOut = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="shell">
      <aside className={`sidebar no-print ${open ? "is-open" : ""}`}>
        <div className="sidebar-top">
          <Link to="/dashboard" onClick={() => setOpen(false)}><Logo /></Link>
          <button className="icon-btn sidebar-close" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="nav" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? "is-active" : ""}`} onClick={() => setOpen(false)}>
              <Icon size={17} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-chip">
            <span className="avatar">{initials}</span>
            <span className="user-meta">
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </span>
          </div>
          <button className="nav-link nav-link-button" onClick={signOut}><LogOut size={17} /> Log out</button>
        </div>
      </aside>
      {open && <div className="scrim no-print" onClick={() => setOpen(false)} />}

      <div className={`main ${isBuilder ? "main-builder" : ""}`}>
        {!isBuilder && (
        <header className="topbar no-print">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={18} /></button>
          <h1 className="topbar-title">{title}</h1>
          <Link to="/builder/new" className="btn btn-primary"><Plus size={16} /> New resume</Link>
        </header>
        )}
        <main className={isBuilder ? "content-builder" : "content"}>
          <div key={isBuilder ? "builder" : pathname} className="route-fade">
            <Outlet context={{ openMenu: () => setOpen(true) }} />
          </div>
        </main>
      </div>
    </div>
  );
}
