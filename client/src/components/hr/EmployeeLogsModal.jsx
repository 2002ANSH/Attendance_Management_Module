import React from "react";
import styles from "./EmployeeLogsModal.module.css";

const EmployeeLogsModal = ({ isOpen, onClose, user, history, loading }) => {
  if (!isOpen || !user) return null;

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h3>Attendance Logs - {user.name}</h3>
          <button onClick={onClose} className={styles.modalClose}>✕</button>
        </div>
        <div className={styles.modalBody}>
          <div className={styles.infoSubtitle}>
            Showing full attendance history registered for {user.email}.
          </div>

          <div className={styles.tableContainer}>
            <table className={styles.modernTable}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Clock In</th>
                  <th>Clock Out</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="3" style={{ textAlign: "center" }}>Loading records...</td>
                  </tr>
                ) : history.length === 0 ? (
                  <tr>
                    <td colSpan="3" style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>No attendance records registered.</td>
                  </tr>
                ) : (
                  history.map((rec) => (
                    <tr key={rec.id}>
                      <td>{rec.date}</td>
                      <td>{formatDateTime(rec.clockIn)}</td>
                      <td>{formatDateTime(rec.clockOut)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        <div className={styles.modalFooter}>
          <button onClick={onClose} className={styles.btn}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmployeeLogsModal;
