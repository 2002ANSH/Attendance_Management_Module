import React, { useState } from "react";
import { Search, Eye } from "lucide-react";
import styles from "./EmployeesDirectoryTable.module.css";

const EmployeesDirectoryTable = ({ users, loading, onViewLogsClick }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const startIndex = (page - 1) * itemsPerPage;
  const currentItems = filteredUsers.slice(startIndex, startIndex + itemsPerPage);

  const handlePrev = () => setPage((p) => Math.max(p - 1, 1));
  const handleNext = () => setPage((p) => Math.min(p + 1, totalPages));

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setPage(1); // Reset page to 1 when search changes
  };

  return (
    <div className={styles.card}>
      <div className={styles.headerRow}>
        <h3 className={styles.title}>Employees Directory</h3>
        <div className={styles.searchBox}>
          <div className={styles.searchIconWrapper}>
            <Search size={16} className={styles.searchIcon} />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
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
              <th>Employee ID</th>
              <th>Name</th>
              <th>Email Address</th>
              <th>Status</th>
              <th>Records</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>Loading employees...</td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>No employees matching search query</td>
              </tr>
            ) : (
              currentItems.map((user) => (
                <tr key={user.id}>
                  <td>#{user.id}</td>
                  <td className={styles.empName}>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`${styles.statusBadge} ${user.isActive ? styles.active : styles.inactive}`}>
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <button 
                      onClick={() => onViewLogsClick(user)} 
                      className={styles.btn}
                    >
                      <Eye size={12} />
                      <span>View Logs</span>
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

export default EmployeesDirectoryTable;
