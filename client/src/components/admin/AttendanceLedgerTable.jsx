import React, { useState } from "react";
import { Search } from "lucide-react";
import styles from "./AttendanceLedgerTable.module.css";

const AttendanceLedgerTable = ({ records, loading }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 6;

  const filteredRecords = records.filter((r) => {
    const q = searchQuery.toLowerCase();
    const name = r.user?.name || "";
    const email = r.user?.email || "";
    const date = r.date || "";
    return name.toLowerCase().includes(q) || email.toLowerCase().includes(q) || date.includes(q);
  });

  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage) || 1;
  const startIndex = (page - 1) * itemsPerPage;
  const currentItems = filteredRecords.slice(startIndex, startIndex + itemsPerPage);

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const handlePrev = () => setPage((p) => Math.max(p - 1, 1));
  const handleNext = () => setPage((p) => Math.min(p + 1, totalPages));

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  return (
    <div className={styles.card}>
      <div className={styles.headerRow}>
        <h3 className={styles.title}>Company Attendance Ledger</h3>
        <div className={styles.searchBox}>
          <div className={styles.searchIconWrapper}>
            <Search size={16} className={styles.searchIcon} />
            <input 
              type="text" 
              placeholder="Search by name, email, or date..." 
              className={styles.searchInput} 
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.modernTable}>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Date</th>
              <th>Clock In</th>
              <th>Clock Out</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>Loading ledger...</td>
              </tr>
            ) : filteredRecords.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>No records found matching query</td>
              </tr>
            ) : (
              currentItems.map((rec) => (
                <tr key={rec.id}>
                  <td>
                    <div className={styles.empName}>{rec.user?.name}</div>
                    <div className={styles.empEmail}>{rec.user?.email}</div>
                  </td>
                  <td>{rec.date}</td>
                  <td>{formatDateTime(rec.clockIn)}</td>
                  <td>{formatDateTime(rec.clockOut)}</td>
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

export default AttendanceLedgerTable;
