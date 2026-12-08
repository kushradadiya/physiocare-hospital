# PhysioCare — Advanced Physiotherapy & Rehabilitation Hospital Management System

> 🌐 **Live 3D Web App:** [https://physiocare-hospital.kushradadiya.workers.dev](https://physiocare-hospital.kushradadiya.workers.dev)

Fullstack Clinic Management application built with React, Vite, Three.js 3D Rehab Lab, Framer Motion, Express.js, and Firebase Cloud Firestore (with automatic resilient persistent database fallback).

---

## 🚀 Quick Start Guide

### 1. Start the Backend Server
From the project root:
```powershell
# Option A: From root
npm.cmd run server

# Option B: Directly with Node
node server/server.js

# Option C: From the server directory with hot-reloading
cd server
npm.cmd run dev
```
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

### 2. Start the Frontend Application
From the project root:
```powershell
npm.cmd run dev
```
- **Frontend App**: http://localhost:5173

*(Note: On Windows PowerShell, if you see an execution policy error regarding `npm.ps1`, use `npm.cmd` or run in Command Prompt).*

---

## 🛠️ Architecture & Database Configuration

### Hybrid Database Architecture (Firebase Cloud Firestore + Resilient Persistent Store)
- **Firebase Firestore Configuration**:
  - Configure your Firebase Web App credentials in [firebase.config.json](file:///d:/physiotherapy-hospital-firebase-fullstack/firebase.config.json).
  - Firestore Security Rules: Ensure Cloud Firestore rules allow read/write in Firebase Console (`allow read, write: if true;` or Test Mode).
- **One-Click Local Data Migration to Firebase**:
  - To sync all locally registered patients (e.g. Parth Patel and others in `server/data/db.json`) into Cloud Firestore:
    ```powershell
    npm.cmd run sync
    ```
- **Automatic Resilient Fallback (`server/data/db.json`)**:
  - If Firebase Cloud Firestore keys contain placeholders or security rules reject access with `"Missing or insufficient permissions"`, the backend seamlessly switches to a local persistent JSON database stored at `server/data/db.json`.
  - **No crashes, no 500 errors!** All data (patients, attendance, fees, settings) is safely preserved and fully functional across restarts.
  - The database status is actively reported in `GET /api/health` and displayed live on the frontend header.

### Collections & Storage:
- **`patients`**: Complete patient profiles, age, contact info, shift, therapy plan, fee, status, and diagnosis.
- **`attendance`**: Daily patient attendance records by shift, date, check-in time, and status (`Present` / `Absent`).
- **`fees`**: Patient billing invoices, monthly fees, payment status (`Paid` / `Pending`), payment mode (UPI, Cash, Card), and payment date.
- **`settings`**: Hospital/clinic name, chief doctor/administrator, contact information, and shift operational hours.

---

## 📋 API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check & database connection probe |
| `GET` | `/api/dashboard` | Dashboard analytics (patients, present count, income, weekly stats) |
| `GET` | `/api/patients` | List patients (supports `?search=` and `?shift=`) |
| `GET` | `/api/patients/:id` | Get specific patient profile |
| `POST` | `/api/patients` | Register new patient & generate monthly fee invoice |
| `PUT` | `/api/patients/:id` | Update patient profile |
| `DELETE` | `/api/patients/:id` | Delete patient & related attendance/fee records |
| `GET` | `/api/attendance` | Get attendance logs (supports `?date=`, `?shift=`, `?patientId=`) |
| `POST` | `/api/attendance` | Record or toggle patient attendance for a shift |
| `GET` | `/api/fees` | Get fee records (supports `?month=`, `?patientId=`, `?status=`) |
| `PUT` | `/api/fees/:id` | Update fee record status (`Paid` / `Pending`) & payment details |
| `GET` | `/api/income/monthly` | Monthly income report, collection rate, and plan breakdown |
| `GET` | `/api/settings` | Get clinic settings and operating hours |
| `PUT` | `/api/settings` | Update clinic settings and chief administrator |
