import React, { useState } from "react";
import styles from "./AuditLogsTable.module.css";

const AuditLogsTable = ({ auditLogs, loading }) => {
  const [page, setPage] = useState(1);
  const itemsPerPage = 6;

  const totalPages = Math.ceil(auditLogs.length / itemsPerPage) || 1;
  const startIndex = (page - 1) * itemsPerPage;
  const currentItems = auditLogs.slice(startIndex, startIndex + itemsPerPage);

  const formatFullDateTime = (dateStr) => {
    return new Date(dateStr).toLocaleString();
  };

  const handlePrev = () => setPage((p) => Math.max(p - 1, 1));
  const handleNext = () => setPage((p) => Math.min(p + 1, totalPages));

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>System Audit Trails</h3>
      <p className={styles.subtitle}>
        Permanent ledger recording all admin modifications and workflow action events.
      </p>

      <div className={styles.tableContainer}>
        <table className={styles.modernTable}>
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Action Event</th>
              <th>Performed By</th>
              <th>Logged Details</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>Loading audit trails...</td>
              </tr>
            ) : auditLogs.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>No audit trails recorded</td>
              </tr>
            ) : (
              currentItems.map((log) => (
                <tr key={log.id}>
                  <td>{formatFullDateTime(log.createdAt)}</td>
                  <td>
                    <span className={styles.statusBadge}>
                      {log.action}
                    </span>
                  </td>
                  <td>
                    <div className={styles.opName}>{log.user?.name}</div>
                    <div className={styles.opEmail}>{log.user?.email}</div>
                  </td>
                  <td className={styles.logDetails}>{log.details}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div className={styles.pagination}>
          <span className={styles.paginationInfo}>
            Page {page} of {totalPages}
          </span>
          <div className={styles.paginationButtons}>
            <button 
              disabled={page === 1} 
              onClick={handlePrev} 
              className={`${styles.btn} ${styles.btnSecondary}`}
            >
              Prev
            </button>
            <button 
              disabled={page === totalPages} 
              onClick={handleNext} 
              className={`${styles.btn} ${styles.btnSecondary}`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuditLogsTable;
