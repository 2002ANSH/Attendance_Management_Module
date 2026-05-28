import React, { useState, useEffect } from "react";
import styles from "./ProcessRequestModal.module.css";

const ProcessRequestModal = ({ isOpen, onClose, onSubmit, request, isApproving }) => {
  const [hrRemarks, setHrRemarks] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setHrRemarks("");
    setError("");
  }, [isOpen, request, isApproving]);

  if (!isOpen || !request) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!isApproving && !hrRemarks.trim()) {
      setError("Remarks are required to reject a request.");
      return;
    }

    onSubmit({
      id: request.id,
      hrRemarks,
      isApproving
    });
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h3>{isApproving ? "Approve Correction Request" : "Reject Correction Request"}</h3>
          <button onClick={onClose} className={styles.modalClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className={styles.modalBody}>
            {error && (
              <div style={{ color: "var(--color-danger)", fontSize: "0.85rem", fontWeight: "600", padding: "8px 12px", background: "var(--color-danger-glow)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "var(--radius-sm)" }}>
                {error}
              </div>
            )}

            <div className={styles.detailsBlock}>
              <div><strong>Employee:</strong> {request.user?.name}</div>
              <div><strong>Type:</strong> {request.requestType.replace(/_/g, " ")}</div>
              <div><strong>Requested Time:</strong> {new Date(request.correctedTime).toLocaleString()}</div>
              <div><strong>Reason:</strong> "{request.reason}"</div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>HR Remarks {!isApproving && <span style={{ color: "var(--color-danger)" }}>*</span>}</label>
              <textarea 
                className={styles.formTextarea} 
                placeholder={isApproving ? "Optional feedback remarks" : "Explain why this request is rejected (required)"}
                value={hrRemarks} 
                onChange={(e) => setHrRemarks(e.target.value)}
                required={!isApproving}
              />
            </div>
          </div>
          <div className={styles.modalFooter}>
            <button type="button" onClick={onClose} className={`${styles.btn} ${styles.btnSecondary}`}>
              Cancel
            </button>
            <button type="submit" className={`${styles.btn} ${isApproving ? styles.btnSuccess : styles.btnDanger}`}>
              {isApproving ? "Approve Request" : "Reject Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProcessRequestModal;
