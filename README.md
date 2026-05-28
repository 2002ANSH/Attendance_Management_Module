# Attendance Management System

A maintainable, business-ready attendance workflow module featuring roles for Admin, HR, and Employees. Built using React, Express, Prisma ORM, and PostgreSQL.

## Features

- **Unified Authentication**: Single login page that automatically handles roles and redirects users to their appropriate dashboard portal.
- **Employee Portal**:
  - Daily Clock-In/Clock-Out checks (enforces clock-in before clock-out, single clock action per day).
  - Live worked hours indicator.
  - Raise correction requests for forgotten or wrong check-ins (missed/wrong clock-in/out).
  - Log history with status tracking (Pending, Approved, Rejected) and HR feedback remarks.
- **HR Portal**:
  - Pending correction requests validation dashboard (Approve/Reject requests with mandatory remarks for rejection).
  - Employees directory list with search and detailed historical attendance log inspections.
  - Register new Employee accounts with instant regex validation.
- **Admin Portal**:
  - Full user management: Toggle active/inactive states of users, dynamic role modifications.
  - Setup attendance rules: Configure office hours (24h validation format) and grace periods.
  - Complete company attendance ledger directory.
  - Full system Audit Logs logging for administrative transparency.
- **Security & Integrity**:
  - Server-side role-based API protection.
  - Prevention of duplicate check-ins and duplicate pending correction requests for the same date.

---

## Tech Stack

- **Frontend**: React (Vite), React Router v6, Lucide React (Icons), Vanilla CSS (Dark Glassmorphism UI).
- **Backend**: Node.js, Express, JWT Authentication, bcrypt password hashing.
- **Database**: PostgreSQL with Prisma ORM.

---

## Seed Test Credentials

Run `node seed-users.js` inside the `server` directory to clear and initialize the database. The script inserts three roles with the following credentials:

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@example.com` | `admin123` |
| **HR** | `hr@example.com` | `hrmanager123` |
| **Employee** | `employee@example.com` | `employee123` |

---

## Setup & Run Instructions

### Prerequisites
- Node.js installed (v18+)
- PostgreSQL database up and running on port 5432.

### 1. Database Setup
Ensure that the PostgreSQL database matches the connection string in `server/.env`:
```
DATABASE_URL="postgresql://postgres:Ansh@123@localhost:5432/attendence_db"
JWT_SECRET="attendance_secret"
```

### 2. Install & Start Server
Navigate to the `server` directory, install dependencies, run migrations, and seed data:
```bash
cd server
npm install
npx prisma migrate dev --name init
node seed-users.js
npm run dev
```
The backend server runs on `http://localhost:5000`.

### 3. Install & Start Client
Navigate to the `client` directory, install dependencies, and run development mode:
```bash
cd client
npm install
npm run dev
```
The client application runs on `http://localhost:5173` (or `http://localhost:5174`).
