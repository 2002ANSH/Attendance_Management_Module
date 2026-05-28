# Technical Design Note

This document explains the architecture, database design choices, and business assumptions made for the Attendance Management System.

---

## 1. System Architecture

The application implements a decoupled Client-Server architecture:
- **Client (Frontend)**: Single Page Application (SPA) built using React. Form validation is performed client-side using regular expressions (e.g., email syntax and 24-hour time formatting) to ensure quick user response before querying the backend.
- **Server (Backend)**: Express REST API utilizing JWT tokens for stateless authentication.
- **Database (Persistence)**: PostgreSQL managed with Prisma ORM.

### Security & Role-Based Access Control (RBAC)
- All private APIs are guarded by `verifyToken` middleware, which parses the Bearer JWT token.
- Role validations are enforced server-side using the `authorizeRoles("ADMIN", "HR", ...)` wrapper. For example, toggle status and rule adjustments are restricted to `ADMIN` on the server level, preventing malicious requests.
- Scoped data access: The `/api/corrections` GET endpoint automatically detects if the requester is an `EMPLOYEE` and filters requests to return only their data, while HR/Admin receive the full ledger.

---

## 2. Database Design & Normalization

The PostgreSQL schema is structured for third normal form (3NF) to support future extensions:

```mermaid
erDiagram
    USER ||--o{ ATTENDANCE_RECORD : "marks"
    USER ||--o{ CORRECTION_REQUEST : "submits"
    USER ||--o{ AUDIT_LOG : "triggers"
    
    USER {
        int id PK
        string name
        string email UK
        string password
        boolean isActive
        RoleType role
    }
    
    ATTENDANCE_RECORD {
        int id PK
        int userId FK
        string date
        datetime clockIn
        datetime clockOut
    }
    
    CORRECTION_REQUEST {
        int id PK
        int userId FK
        int attendanceId FK
        CorrectionType requestType
        datetime correctedTime
        string reason
        RequestStatus status
        string hrRemarks
        datetime createdAt
    }
    
    ATTENDANCE_RULE {
        int id PK
        string ruleName UK
        string officeTime
        int gracePeriod
    }
    
    AUDIT_LOG {
        int id PK
        string action
        int userId FK
        string details
        datetime createdAt
    }
```

### Normalization Logic:
1. **AttendanceRecord**: Date is represented as a String (`YYYY-MM-DD`) and constrained together with `userId` as `@@unique([userId, date])`. This ensures that a single user can only have one attendance record per day.
2. **CorrectionRequest**: Contains an optional link to `AttendanceRecord` (`attendanceId`). If an employee completely missed check-in on an absent day, `attendanceId` can be null. The target date is instead extracted from `correctedTime`.
3. **AuditLog**: Independent trail linked to `User` (the operator) to record changes like creation of accounts, shift parameter updates, and correction approvals.

---

## 3. Assumptions & Logic Choices

- **Clock-in / Clock-out Constraint**: Clock-out button is disabled unless a clock-in record exists for today, ensuring a logical check-out sequence.
- **Deactivation Handling**: A user with `isActive = false` will be blocked from logging in (verified during auth credential checks).
- **Missed Clock-In Approvals**: When HR approves a `MISSED_IN_TIME` request, the backend performs a Prisma `upsert` query. If no attendance record exists for that date (because the employee didn't register anything), it creates one with the corrected clock-in time. If a record exists, it updates `clockIn`.
- **Date Duplication Protection**: We evaluate duplicate pending requests on the same date by constructing a date range query (00:00:00 to 23:59:59) on the requested date and checking for existing `PENDING` states. This handles cases where `attendanceId` is null.
- **Audit Trails**: All state changes (account creations, toggling user statuses, shift configuration modifications, approvals/rejections) create a corresponding database log specifying who performed the action and what was changed.
