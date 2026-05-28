import React, { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import styles from "./ClockCard.module.css";

const ClockCard = ({ todayRecord, actionLoading, onClockIn, onClockOut }) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={styles.clockCard}>
      <Clock size={40} style={{ color: "var(--color-accent)", marginBottom: "8px" }} />
      <h3 className={styles.title}>{currentTime.toDateString()}</h3>
      <div className={styles.clockTimer}>
        {currentTime.toLocaleTimeString([], { hour12: false })}
      </div>
      
      <div className={styles.clockActions}>
        <button 
          onClick={onClockIn} 
          disabled={actionLoading || !!todayRecord} 
          className={`${styles.btn} ${styles.btnPrimary}`}
        >
          Clock In
        </button>
        <button 
          onClick={onClockOut} 
          disabled={actionLoading || !todayRecord || !!todayRecord?.clockOut} 
          className={`${styles.btn} ${styles.btnSecondary}`}
        >
          Clock Out
        </button>
      </div>
    </div>
  );
};

export default ClockCard;
