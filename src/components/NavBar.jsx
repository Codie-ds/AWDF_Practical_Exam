import { Link, NavLink, useNavigate } from "react-router-dom";
import { ArrowUpRight, Box, LogOut, Package, Plus, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <header className="navbar">
      <Link to={customer ? "/my-parcels" : "/"} className="brand">
        <span className="brand-mark"><Box size={21} strokeWidth={2.5} /></span>
        <span>swift<span className="brand-accent">parcel</span><small>LOGISTICS, MADE SIMPLE</small></span>
      </Link>

      <nav className="nav-links">
        {customer ? (
          <>
            <NavLink to="/my-parcels"><Package size={16} /> My parcels</NavLink>
            <NavLink to="/book"><Plus size={16} /> Book a parcel</NavLink>
            {role === "agent" && <NavLink to="/agent"><ArrowUpRight size={16} /> Agent panel</NavLink>}
          </>
        ) : (
          <span className="nav-promise">Reliable delivery. Real peace of mind.</span>
        )}
      </nav>

      {customer ? (
        <div className="nav-user">
          <div className="avatar"><UserRound size={17} /></div>
          <div className="nav-user-copy"><strong>{customer.name}</strong><span>{role}</span></div>
          <button className="icon-button" onClick={handleLogout} aria-label="Log out" title="Log out"><LogOut size={17} /></button>
        </div>
      ) : (
        <span className="secure-label"><span className="secure-dot" /> Secure portal</span>
      )}
    </header>
  );
}
