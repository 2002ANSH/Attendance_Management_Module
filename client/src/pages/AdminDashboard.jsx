import React, { useState, useEffect } from "react";
import { Users, Settings, ClipboardList, Database, AlertTriangle, CheckCircle, RefreshCw } from "lucide-react";
import Navbar from "../components/Navbar";
import UsersManagementTable from "../components/admin/UsersManagementTable";
import CreateUserForm from "../components/admin/CreateUserForm";
import ShiftRulesForm from "../components/admin/ShiftRulesForm";
import AttendanceLedgerTable from "../components/admin/AttendanceLedgerTable";
import AuditLogsTable from "../components/admin/AuditLogsTable";
import styles from "./AdminDashboard.module.css";

const AdminDashboard = () => {
  // Tabs: "users", "rules", "records", "audit"
  const [activeTab, setActiveTab] = useState("users");

  // Data State
  const [users, setUsers] = useState([]);
  const [records, setRecords] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [rules, setRules] = useState({ officeTime: "09:00", gracePeriod: 15 });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Submitting States
  const [rulesLoading, setRulesLoading] = useState(false);
  const [regLoading, setRegLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      // 1. Fetch Users
      const usersRes = await fetch("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData.users || []);
      }

      // 2. Fetch Attendance Records
      const recordsRes = await fetch("http://localhost:5000/api/attendance/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (recordsRes.ok) {
        const recordsData = await recordsRes.json();
        setRecords(recordsData.records || []);
      }

      // 3. Fetch Audit Logs
      const auditRes = await fetch("http://localhost:5000/api/audit-logs", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (auditRes.ok) {
        const auditData = await auditRes.json();
        setAuditLogs(auditData.logs || []);
      }

      // 4. Fetch Rules
      const rulesRes = await fetch("http://localhost:5000/api/rules", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (rulesRes.ok) {
        const rulesData = await rulesRes.json();
        setRules(rulesData);
      }
    } catch (err) {
      setError("Failed to load Admin resources.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleUserStatus = async (userId) => {
    setError("");
    setSuccess("");
    const token = localStorage.getItem("token");
    
    try {
      const response = await fetch(`http://localhost:5000/api/users/${userId}/toggle`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update user status");
      
      setSuccess("User active status updated!");
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    setError("");
    setSuccess("");
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`http://localhost:5000/api/users/${userId}/role`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update user role");

      setSuccess("User role updated successfully!");
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateRulesSubmit = async (rulesData) => {
    setError("");
    setSuccess("");
    setRulesLoading(true);
    const token = localStorage.getItem("token");

    try {
      const response = await fetch("http://localhost:5000/api/rules", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(rulesData),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update rules");

      setSuccess("Attendance rules updated!");
      setRules(data.rule);
      fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setRulesLoading(false);
    }
  };

  const handleRegisterUserSubmit = async (userData, clearFormCallback) => {
    setError("");
    setSuccess("");
    setRegLoading(true);
    const token = localStorage.getItem("token");

    try {
      const response = await fetch("http://localhost:5000/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to create user");

      setSuccess(`User "${userData.name}" created successfully!`);
      clearFormCallback();
      fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className={styles.dashboardWrapper}>
      <Navbar />
      <main className={styles.mainContent}>
        {error && (
          <div className={`${styles.alert} ${styles.alertDanger}`}>
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className={`${styles.alert} ${styles.alertSuccess}`}>
            <CheckCircle size={16} />
            <span>{success}</span>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className={styles.tabNav}>
            <button 
              className={`${styles.tabBtn} ${activeTab === "users" ? styles.active : ""}`}
              onClick={() => setActiveTab("users")}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Users size={16} />
                <span>User Management</span>
              </div>
            </button>
            <button 
              className={`${styles.tabBtn} ${activeTab === "rules" ? styles.active : ""}`}
              onClick={() => setActiveTab("rules")}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Settings size={16} />
                <span>Attendance Rules</span>
              </div>
            </button>
            <button 
              className={`${styles.tabBtn} ${activeTab === "records" ? styles.active : ""}`}
              onClick={() => setActiveTab("records")}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <ClipboardList size={16} />
                <span>Full Records</span>
              </div>
            </button>
            <button 
              className={`${styles.tabBtn} ${activeTab === "audit" ? styles.active : ""}`}
              onClick={() => setActiveTab("audit")}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Database size={16} />
                <span>Audit Logs</span>
              </div>
            </button>
          </div>

          <button onClick={fetchData} className={styles.btn}>
            <RefreshCw size={14} />
          </button>
        </div>

        {activeTab === "users" && (
          <div className={styles.dashboardGrid}>
            <UsersManagementTable 
              users={users}
              loading={loading}
              onToggleStatus={handleToggleUserStatus}
              onChangeRole={handleChangeRole}
            />
            <CreateUserForm 
              onSubmit={handleRegisterUserSubmit}
              loading={regLoading}
            />
          </div>
        )}

        {activeTab === "rules" && (
          <ShiftRulesForm 
            rules={rules}
            onSubmit={handleUpdateRulesSubmit}
            loading={rulesLoading}
          />
        )}

        {activeTab === "records" && (
          <AttendanceLedgerTable 
            records={records}
            loading={loading}
          />
        )}

        {activeTab === "audit" && (
          <AuditLogsTable 
            auditLogs={auditLogs}
            loading={loading}
          />
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
