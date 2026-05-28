import React, { useState } from "react";
import { UserPlus, AlertTriangle, Eye, EyeOff } from "lucide-react";
import styles from "./CreateUserForm.module.css";

const CreateUserForm = ({ onSubmit, loading }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("EMPLOYEE");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    // Email regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    onSubmit({ name, email, password, role }, () => {
      // Clear forms (callback)
      setName("");
      setEmail("");
      setPassword("");
      setRole("EMPLOYEE");
    });
  };

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>
        <UserPlus size={20} style={{ color: "var(--color-accent)" }} />
        <span>Create User</span>
      </h3>

      {error && (
        <div className={`${styles.alert} ${styles.alertDanger}`}>
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Full Name</label>
          <input 
            type="text" 
            placeholder="Alice Smith" 
            className={styles.formInput} 
            value={name}
            onChange={(e) => setName(e.target.value)}
            required 
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Email Address</label>
          <input 
            type="email" 
            placeholder="alice@company.com" 
            className={styles.formInput} 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required 
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Role</label>
          <select 
            className={styles.formSelect}
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="HR">HR Manager</option>
            <option value="EMPLOYEE">Regular Employee</option>
          </select>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Temporary Password</label>
          <div style={{ position: "relative" }}>
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="••••••••" 
              className={styles.formInput} 
              style={{ paddingRight: "42px" }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: "14px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--color-text-secondary)",
                display: "flex",
                alignItems: "center"
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading} className={`${styles.btn} ${styles.btnPrimary}`}>
          {loading ? "Creating..." : "Create Account"}
        </button>
      </form>
    </div>
  );
};

export default CreateUserForm;
