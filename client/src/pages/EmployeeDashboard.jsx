import React, { useState, useEffect } from "react";
import { AlertTriangle, CheckCircle } from "lucide-react";
import Navbar from "../components/Navbar";
import ClockCard from "../components/employee/ClockCard";
import TodayStatusCard from "../components/employee/TodayStatusCard";
import AttendanceHistoryTable from "../components/employee/AttendanceHistoryTable";
import CorrectionHistoryTable from "../components/employee/CorrectionHistoryTable";
import CorrectionRequestModal from "../components/employee/CorrectionRequestModal";
import styles from "./EmployeeDashboard.module.css";

const EmployeeDashboard = () => {
  // App state
  const [todayRecord, setTodayRecord] = useState(null);
  const [workingHours, setWorkingHours] = useState(null);
  const [history, setHistory] = useState([]);
  const [corrections, setCorrections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      // 1. Fetch Today Status
      const todayRes = await fetch("http://localhost:5000/api/attendance/today", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (todayRes.ok) {
        const todayData = await todayRes.json();
        setTodayRecord(todayData.attendance);
        setWorkingHours(todayData.workingHours);
      } else {
        setTodayRecord(null);
        setWorkingHours(null);
      }

      // 2. Fetch History
      const historyRes = await fetch("http://localhost:5000/api/attendance/history", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (historyRes.ok) {
        const historyData = await historyRes.json();
        setHistory(historyData.history || []);
      }

      // 3. Fetch Corrections
      const correctionsRes = await fetch("http://localhost:5000/api/corrections", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (correctionsRes.ok) {
        const corrData = await correctionsRes.json();
        setCorrections(corrData.requests || []);
      }
    } catch (err) {
      setError("Failed to fetch dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleClockIn = async () => {
    setActionLoading(true);
    setError("");
    setSuccess("");
    const token = localStorage.getItem("token");

    try {
      const response = await fetch("http://localhost:5000/api/attendance/clock-in", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to clock-in");
      setSuccess("Clocked-in successfully!");
      fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleClockOut = async () => {
    setActionLoading(true);
    setError("");
    setSuccess("");
    const token = localStorage.getItem("token");

    try {
      const response = await fetch("http://localhost:5000/api/attendance/clock-out", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to clock-out");
      setSuccess("Clocked-out successfully!");
      fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenModal = (record = null) => {
    setSelectedRecord(record);
    setIsModalOpen(true);
  };

  const handleRaiseCorrection = async (formData) => {
    setError("");
    setSuccess("");
    const token = localStorage.getItem("token");

    try {
      const response = await fetch("http://localhost:5000/api/corrections", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to submit request");

      setSuccess("Correction request raised successfully!");
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.message);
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

        <div className={styles.dashboardGrid}>
          <ClockCard 
            todayRecord={todayRecord}
            actionLoading={actionLoading}
            onClockIn={handleClockIn}
            onClockOut={handleClockOut}
          />
          <TodayStatusCard 
            todayRecord={todayRecord}
            workingHours={workingHours}
            onForgotClick={() => handleOpenModal(null)}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          <AttendanceHistoryTable 
            history={history}
            loading={loading}
            onRefresh={fetchData}
            onCorrectClick={handleOpenModal}
          />
          <CorrectionHistoryTable 
            corrections={corrections}
            loading={loading}
          />
        </div>

        <CorrectionRequestModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleRaiseCorrection}
          record={selectedRecord}
        />
      </main>
    </div>
  );
};

export default EmployeeDashboard;
