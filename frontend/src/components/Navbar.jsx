import { Link, NavLink } from "react-router-dom";
import { useAuth, home } from "../context/AuthContext";
import { BookOpen, ArrowUpRight } from "lucide-react";
export default function Navbar() {
  const { user: u, logout } = useAuth(),
    role = u?.status === "approved" ? u.role : "";
  return (
    <header>
      <nav>
        <Link className="brand" to={u ? home(u) : "/"}>
          <i>
            <BookOpen strokeWidth={2.4} />
          </i>
          GuruMitra
        </Link>
        <div className="links">
          {!u ? (
            <>
              <a href="/#how">How it works</a>
              <a href="/#tuition">Tuition modes</a>
              <a href="/#faq">FAQs</a>
            </>
          ) : (
            <>
              <NavLink end to={home(u)}>
                {role === "admin" ? "Admin" : "Home"}
              </NavLink>
              {role === "parent" && (
                <NavLink to="/parent/requests">My Requests</NavLink>
              )}
              {role === "mentor" && (
                <>
                  <NavLink to="/mentor/dashboard">Dashboard</NavLink>
                  <NavLink to="/mentor/profile">Profile</NavLink>
                </>
              )}
              <NavLink to="/support">Support</NavLink>
            </>
          )}
        </div>
        {u ? (
          <button className="outline" onClick={logout}>
            Logout
          </button>
        ) : (
          <div className="row">
            <Link to="/login">Log in</Link>
            <Link className="btn dark" to="/register">
              Register <ArrowUpRight />
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
