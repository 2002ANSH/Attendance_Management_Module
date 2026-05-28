import React, { useState } from "react";
import { Search } from "lucide-react";
import styles from "./UsersManagementTable.module.css";

const UsersManagementTable = ({ users, loading, onToggleStatus, onChangeRole }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 6;

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q);
  });

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const startIndex = (page - 1) * itemsPerPage;
  const currentItems = filteredUsers.slice(startIndex, startIndex + itemsPerPage);

  const handlePrev = () => setPage((p) => Math.max(p - 1, 1));
  const handleNext = () => setPage((p) => Math.min(p + 1, totalPages));

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  return (
    <div className={styles.card}>
      <div className={styles.headerRow}>
        <h3 className={styles.title}>Users List</h3>
        <div className={styles.searchBox}>
          <div className={styles.searchIconWrapper}>
            <Search size={16} className={styles.searchIcon} />
            <input 
              type="text" 
              placeholder="Search users..." 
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
              <th>User</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>Loading users...</td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>No users registered.</td>
              </tr>
            ) : (
              currentItems.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className={styles.userName}>{user.name}</div>
                    <div className={styles.userEmail}>{user.email}</div>
                  </td>
                  <td>
                    {user.email === "admin@example.com" ? (
                      <span style={{ fontSize: "0.85rem", fontWeight: "700" }}>{user.role}</span>
                    ) : (
                      <select 
                        className={styles.formSelect} 
                        value={user.role}
                        onChange={(e) => onChangeRole(user.id, e.target.value)}
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="HR">HR</option>
                        <option value="EMPLOYEE">EMPLOYEE</option>
                      </select>
                    )}
                  </td>
                  <td>
                    <span className={`${styles.statusBadge} ${user.isActive ? styles.active : styles.inactive}`}>
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    {user.email !== "admin@example.com" ? (
                      <button 
                        onClick={() => onToggleStatus(user.id)} 
                        className={`${styles.btn} ${user.isActive ? styles.btnSecondary : styles.btnPrimary}`}
                      >
                        {user.isActive ? "Deactivate" : "Activate"}
                      </button>
                    ) : (
                      <span className={styles.systemText}>System Owner</span>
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

export default UsersManagementTable;
