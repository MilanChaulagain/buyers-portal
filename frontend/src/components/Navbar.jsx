import { useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css";

export default function Navbar({ user }) {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand" onClick={() => navigate("/dashboard")}>
          <span className="logo-mark">PH</span>
          <span className="brand-text">PropertyHub</span>
        </div>

        <div className="navbar-links">
          {location.pathname === "/dashboard" && (
            <>
              <a href="#all" className="nav-link">
                Properties
              </a>
              <a href="#favorites" className="nav-link">
                Favorites
              </a>
            </>
          )}
        </div>

        {user && (
          <div className="navbar-user">
            <div className="user-info">
              <p className="user-name">{user.name}</p>
              <p className="user-role">{user.role}</p>
            </div>
            <button onClick={logout} className="btn-logout">
              Sign out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
