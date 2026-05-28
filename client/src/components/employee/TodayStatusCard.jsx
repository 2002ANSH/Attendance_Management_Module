import React from "react";
import { Calendar, Plus } from "lucide-react";
import styles from "./TodayStatusCard.module.css";

const TodayStatusCard = ({ todayRecord, workingHours, onForgotClick }) => {
  const formatDateTime = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatWorkingHours = (hoursVal) => {
    if (!hoursVal) return "-";
    const hoursFloat = parseFloat(hoursVal);
    if (isNaN(hoursFloat)) return "-";
    
    const hrs = Math.floor(hoursFloat);
    const mins = Math.round((hoursFloat - hrs) * 60);
    
    if (hrs === 0) {
      return `${mins} mins`;
    }
    return `${hrs} hrs ${mins} mins`;
  };

  return (
    <div className={styles.card}>
      <div>
        <h3 className={styles.title}>
          <Calendar size={20} style={{ color: "var(--color-accent)" }} />
          <span>Today's Status</span>
        </h3>
        
        <div className={styles.infoList}>
          <div className={styles.infoRow}>
            <span className={styles.label}>Status:</span>
            <span className={styles.val}>
              {!todayRecord ? "Not Clocked In" : todayRecord.clockOut ? "Completed" : "Active"}
            </span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.label}>Clock In:</span>
            <span className={styles.val}>{todayRecord ? formatDateTime(todayRecord.clockIn) : "-"}</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.label}>Clock Out:</span>
            <span className={styles.val}>{todayRecord ? formatDateTime(todayRecord.clockOut) : "-"}</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.label}>Working Hours:</span>
            <span className={styles.valHighlight}>{formatWorkingHours(workingHours)}</span>
          </div>
        </div>
      </div>

      <button onClick={onForgotClick} className={styles.btn}>
        <Plus size={16} />
        <span>Forgot Clock-In / Out?</span>
      </button>
    </div>
  );
};

export default TodayStatusCard;
