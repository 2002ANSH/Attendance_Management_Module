import React, { useState } from "react";
import styles from "./CorrectionHistoryTable.module.css";

const CorrectionHistoryTable = ({ corrections, loading }) => {
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  const totalPages = Math.ceil(corrections.length / itemsPerPage) || 1;
  const startIndex = (page - 1) * itemsPerPage;
  const currentItems = corrections.slice(startIndex, startIndex + itemsPerPage);

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const handlePrev = () => setPage((p) => Math.max(p - 1, 1));
  const handleNext = () => setPage((p) => Math.min(p + 1, totalPages));

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>Correction Requests Status</h3>
      <div className={styles.tableContainer}>
        <table className={styles.modernTable}>
          <thead>
            <tr>
              <th>Target Date</th>
              <th>Type</th>
              <th>Corrected Time</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>Loading corrections...</td>
              </tr>
            ) : corrections.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>No correction requests found</td>
              </tr>
            ) : (
              currentItems.map((request) => (
                <tr key={request.id}>
                  <td>{new Date(request.correctedTime).toISOString().split("T")[0]}</td>
                  <td>{request.requestType.replace(/_/g, " ")}</td>
                  <td>{formatDateTime(request.correctedTime)}</td>
                  <td>{request.reason}</td>
                  <td>
                    <span className={`${styles.statusBadge} ${styles[request.status.toLowerCase()]}`}>
                      {request.status}
                    </span>
                  </td>
                  <td style={{ color: request.hrRemarks ? "var(--color-text-primary)" : "var(--color-text-muted)" }}>
                    {request.hrRemarks || "No remarks yet"}
                  </td>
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
              className={styles.btn}
            >
              Prev
            </button>
            <button 
              disabled={page === totalPages} 
              onClick={handleNext} 
              className={styles.btn}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CorrectionHistoryTable;
