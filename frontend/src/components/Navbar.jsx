import { Link, NavLink } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">MC</span>
          <span className="brand-name">Meridian Careers</span>
        </Link>
        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
            Home
          </NavLink>
          <NavLink to="/apply" className={({ isActive }) => (isActive ? "active" : "")}>
            Apply
          </NavLink>
          <NavLink to="/track" className={({ isActive }) => (isActive ? "active" : "")}>
            Track Application
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
