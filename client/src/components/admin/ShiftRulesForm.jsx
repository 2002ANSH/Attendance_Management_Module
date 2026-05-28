import React, { useState, useEffect } from "react";
import { Settings, AlertTriangle } from "lucide-react";
import styles from "./ShiftRulesForm.module.css";

const ShiftRulesForm = ({ rules, onSubmit, loading }) => {
  const [officeTime, setOfficeTime] = useState("09:00");
  const [gracePeriod, setGracePeriod] = useState(15);
  const [error, setError] = useState("");

  useEffect(() => {
    if (rules) {
      setOfficeTime(rules.officeTime || "09:00");
      setGracePeriod(rules.gracePeriod || 15);
    }
  }, [rules]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    // Regex check for HH:MM format
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!timeRegex.test(officeTime)) {
      setError("Office time must be in HH:MM (24h) format.");
      return;
    }

    if (isNaN(gracePeriod) || Number(gracePeriod) < 0) {
      setError("Grace period must be a non-negative number.");
      return;
    }

    onSubmit({
      officeTime,
      gracePeriod: Number(gracePeriod)
    });
  };

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>
        <Settings size={20} style={{ color: "var(--color-accent)" }} />
        <span>Shift Rules Setup</span>
      </h3>
      <p className={styles.subtitle}>
        Configure standard parameters used to evaluate employee check-ins (e.g. grace period evaluation, late checks).
      </p>

      {error && (
        <div className={`${styles.alert} ${styles.alertDanger}`}>
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Shift Start Time (24h Format HH:MM)</label>
          <input 
            type="text" 
            placeholder="09:00" 
            className={styles.formInput} 
            value={officeTime}
            onChange={(e) => setOfficeTime(e.target.value)}
            required 
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Grace Period (Minutes)</label>
          <input 
            type="number" 
            className={styles.formInput} 
            value={gracePeriod}
            onChange={(e) => setGracePeriod(e.target.value)}
            min="0"
            required 
          />
        </div>

        <button type="submit" disabled={loading} className={`${styles.btn} ${styles.btnPrimary}`}>
          {loading ? "Updating Rules..." : "Save Shift Configuration"}
        </button>
      </form>
    </div>
  );
};

export default ShiftRulesForm;
