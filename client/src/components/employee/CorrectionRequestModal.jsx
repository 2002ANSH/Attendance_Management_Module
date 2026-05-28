import React, { useState, useEffect } from "react";
import { Send } from "lucide-react";
import styles from "./CorrectionRequestModal.module.css";

const CorrectionRequestModal = ({ isOpen, onClose, onSubmit, record }) => {
  const [modalType, setModalType] = useState("MISSED_IN_TIME");
  const [modalDate, setModalDate] = useState("");
  const [modalTime, setModalTime] = useState("09:00");
  const [modalReason, setModalReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (record) {
      setModalDate(record.date);
      setModalType("WRONG_IN_TIME");
      if (record.clockIn) {
        setModalTime(new Date(record.clockIn).toTimeString().slice(0, 5));
      } else {
        setModalTime("09:00");
      }
    } else {
      setModalDate(new Date().toISOString().split("T")[0]);
      setModalType("MISSED_IN_TIME");
      setModalTime("09:00");
    }
    setModalReason("");
    setError("");
  }, [record, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!modalReason.trim()) {
      setError("Please provide a reason for the correction.");
      return;
    }

    const correctedDateTime = new Date(`${modalDate}T${modalTime}`);
    if (isNaN(correctedDateTime.getTime())) {
      setError("Invalid date or time selected.");
      return;
    }

    if (correctedDateTime > new Date()) {
      setError("Corrected time cannot be in the future.");
      return;
    }

    onSubmit({
      attendanceId: record ? record.id : null,
      requestType: modalType,
      correctedTime: correctedDateTime.toISOString(),
      reason: modalReason,
      modalDate // pass along for duplicate checks if needed
    });
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h3>Raise Attendance Correction</h3>
          <button onClick={onClose} className={styles.modalClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className={styles.modalBody}>
            {error && (
              <div style={{ color: "var(--color-danger)", fontSize: "0.85rem", fontWeight: "600", padding: "8px 12px", background: "var(--color-danger-glow)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "var(--radius-sm)" }}>
                {error}
              </div>
            )}

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Request Type</label>
              <select 
                className={styles.formSelect} 
                value={modalType} 
                onChange={(e) => setModalType(e.target.value)}
              >
                <option value="MISSED_IN_TIME">Missed In Time</option>
                <option value="MISSED_OUT_TIME">Missed Out Time</option>
                <option value="WRONG_IN_TIME">Wrong In Time</option>
                <option value="WRONG_OUT_TIME">Wrong Out Time</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Target Date</label>
              <input 
                type="date" 
                className={styles.formInput} 
                value={modalDate} 
                onChange={(e) => setModalDate(e.target.value)}
                disabled={record !== null}
                required 
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Corrected Time</label>
              <input 
                type="time" 
                className={styles.formInput} 
                value={modalTime} 
                onChange={(e) => setModalTime(e.target.value)}
                required 
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Reason for Correction</label>
              <textarea 
                className={styles.formTextarea} 
                placeholder="Explain why the attendance needs correction"
                value={modalReason} 
                onChange={(e) => setModalReason(e.target.value)}
                required
              />
            </div>
          </div>
          
          <div className={styles.modalFooter}>
            <button type="button" onClick={onClose} className={`${styles.btn} ${styles.btnSecondary}`}>
              Cancel
            </button>
            <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>
              <Send size={14} />
              <span>Submit Request</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CorrectionRequestModal;
