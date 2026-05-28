import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { LogOut, CheckSquare } from "lucide-react";
import styles from "./Navbar.module.css";

const Navbar = () => {
  const navigate = useNavigate();
  const userString = localStorage.getItem("user");
  let user = { name: "Guest", role: "None" };

  if (userString) {
    try {
      user = JSON.parse(userString);
    } catch (e) {
      console.error(e);
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <header className={styles.navbar}>
      <Link to="/" className={styles.navBrand}>
        <CheckSquare size={24} style={{ color: "var(--color-accent)" }} />
        <span className={styles.navBrandSpan}>Attendance</span>
      </Link>
      
      <div className={styles.navUser}>
        <div className={styles.userBadge}>
          <span className={styles.name}>{user.name}</span>
          <span className={styles.role}>{user.role}</span>
        </div>
        <button onClick={handleLogout} className={styles.btn}>
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;