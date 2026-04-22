import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Navbar = () => {
  const navigate = useNavigate();
  const student = JSON.parse(localStorage.getItem("student") || "{}");
  const isLoggedIn = !!localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    toast.success("Logged out successfully!");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span>🎓</span> StudentAuth
      </div>
      <div className="nav-links">
        {isLoggedIn ? (
          <>
            <span className="nav-welcome">👋 {student.name}</span>
            <button onClick={handleLogout} className="btn btn-logout btn-small">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="nav-link">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
