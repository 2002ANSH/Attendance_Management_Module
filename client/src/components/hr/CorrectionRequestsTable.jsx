import React, { useState } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import styles from "./CorrectionRequestsTable.module.css";

const CorrectionRequestsTable = ({ requests, loading, onAction }) => {
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  const totalPages = Math.ceil(requests.length / itemsPerPage) || 1;
  const startIndex = (page - 1) * itemsPerPage;
  const currentItems = requests.slice(startIndex, startIndex + itemsPerPage);

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const handlePrev = () => setPage((p) => Math.max(p - 1, 1));
  const handleNext = () => setPage((p) => Math.min(p + 1, totalPages));

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>Correction Requests Handling</h3>
      <div className={styles.tableContainer}>
        <table className={styles.modernTable}>
          <thead>
            <tr>
              <th>Employee Name</th>
              <th>Request Type</th>
              <th>Corrected Time</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>Loading requests...</td>
              </tr>
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>No correction requests submitted</td>
              </tr>
            ) : (
              currentItems.map((request) => (
                <tr key={request.id}>
                  <td>
                    <div className={styles.empName}>{request.user?.name || "Unknown"}</div>
                    <div className={styles.empEmail}>{request.user?.email}</div>
                  </td>
                  <td>{request.requestType.replace(/_/g, " ")}</td>
                  <td>
                    <div>{new Date(request.correctedTime).toISOString().split("T")[0]}</div>
                    <div className={styles.reqTime}>{formatDateTime(request.correctedTime)}</div>
                  </td>
                  <td>{request.reason}</td>
                  <td>
                    <span className={`${styles.statusBadge} ${styles[request.status.toLowerCase()]}`}>
                      {request.status}
                    </span>
                  </td>
                  <td>
                    {request.status === "PENDING" ? (
                      <div className={styles.actionWrapper}>
                        <button 
                          onClick={() => onAction(request, true)} 
                          className={`${styles.btn} ${styles.btnSuccess}`}
                          style={{ padding: "6px 10px" }}
                        >
                          <ThumbsUp size={12} />
                        </button>
                        <button 
                          onClick={() => onAction(request, false)} 
                          className={`${styles.btn} ${styles.btnDanger}`}
                          style={{ padding: "6px 10px" }}
                        >
                          <ThumbsDown size={12} />
                        </button>
                      </div>
                    ) : (
                      <span className={styles.processedText}>Processed</span>
                    )}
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

export default CorrectionRequestsTable;
