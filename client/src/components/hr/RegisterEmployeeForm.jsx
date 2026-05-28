import React, { useState } from "react";
import { UserPlus, AlertTriangle, Eye, EyeOff } from "lucide-react";
import styles from "./RegisterEmployeeForm.module.css";

const RegisterEmployeeForm = ({ onSubmit, loading }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

    onSubmit({ name, email, password }, () => {
      // Clear inputs upon success (callback)
      setName("");
      setEmail("");
      setPassword("");
    });
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "12px", color: "var(--color-accent)" }}>
          <UserPlus size={36} />
        </div>
        <h3>Register New Employee</h3>
        <p>Create employee credentials for the attendance system</p>
      </div>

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
            placeholder="John Doe" 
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
            placeholder="john.doe@company.com" 
            className={styles.formInput} 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required 
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Initial Password</label>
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
          {loading ? "Registering Employee..." : "Register Employee"}
        </button>
      </form>
    </div>
  );
};

export default RegisterEmployeeForm;
