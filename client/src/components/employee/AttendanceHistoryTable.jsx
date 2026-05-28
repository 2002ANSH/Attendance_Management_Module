import React, { useState } from "react";
import { RefreshCw } from "lucide-react";
import styles from "./AttendanceHistoryTable.module.css";

const AttendanceHistoryTable = ({ history, loading, onRefresh, onCorrectClick }) => {
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  const totalPages = Math.ceil(history.length / itemsPerPage) || 1;
  const startIndex = (page - 1) * itemsPerPage;
  const currentItems = history.slice(startIndex, startIndex + itemsPerPage);

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatFullDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString([], { weekday: "short", year: "numeric", month: "short", day: "numeric" });
  };

  const handlePrev = () => setPage((p) => Math.max(p - 1, 1));
  const handleNext = () => setPage((p) => Math.min(p + 1, totalPages));

  return (
    <div className={styles.card}>
      <div className={styles.headerRow}>
        <h3 className={styles.title}>Attendance History</h3>
        <button onClick={onRefresh} className={styles.btn} style={{ padding: "6px 12px" }}>
          <RefreshCw size={14} />
        </button>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.modernTable}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Clock In</th>
              <th>Clock Out</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>Loading history...</td>
              </tr>
            ) : history.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>No history found</td>
              </tr>
            ) : (
              currentItems.map((record) => (
                <tr key={record.id}>
                  <td>{formatFullDate(record.date)}</td>
                  <td>{formatDateTime(record.clockIn)}</td>
                  <td>{formatDateTime(record.clockOut)}</td>
                  <td>
                    <button 
                      onClick={() => onCorrectClick(record)} 
                      className={styles.btn} 
                    >
                      Correct
                    </button>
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

export default AttendanceHistoryTable;
