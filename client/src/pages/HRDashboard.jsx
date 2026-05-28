import React, { useState, useEffect } from "react";
import { AlertTriangle, CheckCircle, RefreshCw } from "lucide-react";
import Navbar from "../components/Navbar";
import CorrectionRequestsTable from "../components/hr/CorrectionRequestsTable";
import EmployeesDirectoryTable from "../components/hr/EmployeesDirectoryTable";
import RegisterEmployeeForm from "../components/hr/RegisterEmployeeForm";
import ProcessRequestModal from "../components/hr/ProcessRequestModal";
import EmployeeLogsModal from "../components/hr/EmployeeLogsModal";
import styles from "./HRDashboard.module.css";

const HRDashboard = () => {
  // Tabs: "requests", "directory", "register"
  const [activeTab, setActiveTab] = useState("requests");
  
  // Data State
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Process Request Modal State
  const [isProcessModalOpen, setIsProcessModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isApproving, setIsApproving] = useState(true);

  // View Logs Modal State
  const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserHistory, setSelectedUserHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Register form state
  const [regLoading, setRegLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      // 1. Fetch Correction Requests
      const reqRes = await fetch("http://localhost:5000/api/corrections", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (reqRes.ok) {
        const reqData = await reqRes.json();
        setRequests(reqData.requests || []);
      }

      // 2. Fetch Users
      const usersRes = await fetch("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        const employees = (usersData.users || []).filter(u => u.role === "EMPLOYEE");
        setUsers(employees);
      }
    } catch (err) {
      setError("Failed to fetch HR data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenProcessModal = (request, approve) => {
    setSelectedRequest(request);
    setIsApproving(approve);
    setIsProcessModalOpen(true);
  };

  const handleProcessRequestSubmit = async ({ id, hrRemarks, isApproving }) => {
    setError("");
    setSuccess("");
    const token = localStorage.getItem("token");
    const endpoint = `http://localhost:5000/api/corrections/${id}/${isApproving ? "approve" : "reject"}`;

    try {
      const response = await fetch(endpoint, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ hrRemarks }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to process request");

      setSuccess(`Correction request ${isApproving ? "approved" : "rejected"} successfully!`);
      setIsProcessModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleOpenLogsModal = async (user) => {
    setSelectedUser(user);
    setIsLogsModalOpen(true);
    setHistoryLoading(true);
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`http://localhost:5000/api/attendance/history/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setSelectedUserHistory(data.history || []);
      } else {
        setSelectedUserHistory([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleRegisterEmployee = async (employeeData, clearFormCallback) => {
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
        body: JSON.stringify({
          ...employeeData,
          role: "EMPLOYEE",
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to create employee");

      setSuccess(`Employee "${employeeData.name}" registered successfully!`);
      clearFormCallback();
      setActiveTab("directory");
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
              className={`${styles.tabBtn} ${activeTab === "requests" ? styles.active : ""}`}
              onClick={() => setActiveTab("requests")}
            >
              Correction Requests
            </button>
            <button 
              className={`${styles.tabBtn} ${activeTab === "directory" ? styles.active : ""}`}
              onClick={() => setActiveTab("directory")}
            >
              Employees Directory
            </button>
            <button 
              className={`${styles.tabBtn} ${activeTab === "register" ? styles.active : ""}`}
              onClick={() => setActiveTab("register")}
            >
              Register Employee
            </button>
          </div>
          
          <button onClick={fetchData} className={styles.btn}>
            <RefreshCw size={14} />
          </button>
        </div>

        {activeTab === "requests" && (
          <CorrectionRequestsTable 
            requests={requests}
            loading={loading}
            onAction={handleOpenProcessModal}
          />
        )}

        {activeTab === "directory" && (
          <EmployeesDirectoryTable 
            users={users}
            loading={loading}
            onViewLogsClick={handleOpenLogsModal}
          />
        )}

        {activeTab === "register" && (
          <RegisterEmployeeForm 
            onSubmit={handleRegisterEmployee}
            loading={regLoading}
          />
        )}

        <ProcessRequestModal 
          isOpen={isProcessModalOpen}
          onClose={() => setIsProcessModalOpen(false)}
          onSubmit={handleProcessRequestSubmit}
          request={selectedRequest}
          isApproving={isApproving}
        />

        <EmployeeLogsModal 
          isOpen={isLogsModalOpen}
          onClose={() => setIsLogsModalOpen(false)}
          user={selectedUser}
          history={selectedUserHistory}
          loading={historyLoading}
        />
      </main>
    </div>
  );
};

export default HRDashboard;
