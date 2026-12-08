# A Project Report on
# PhysioCare
## Advanced Physiotherapy & Rehabilitation Hospital Management System

---

**Silver Oak University, Ahmedabad**  
**Department of Computer Applications**  
**Master of Computer Applications (MCA)**  
**Academic Year 2025 – 2026**

---

### **Submitted By:**
| Division | Program | Enrollment No. | Student Name |
| :---: | :---: | :---: | :---: |
| **(B)** | **MCA** | **2504070100068** | **Radadiya Kush Nitinbhai** |

### **Under the Guidance of:**
**Prof. Akashgiri Goswami**  
Department of Computer Applications, Silver Oak University

---

## ACKNOWLEDGEMENT

I would like to express my sincere gratitude to **Silver Oak University, Ahmedabad** and the **Department of Computer Applications** for providing me with the academic platform, technical environment, and infrastructure to develop this capstone project entitled **"PhysioCare — Advanced Physiotherapy & Rehabilitation Hospital Management System"**.

I am deeply thankful to my respected project guide, **Prof. Akashgiri Goswami**, for his continuous mentorship, constructive feedback, insightful advice, and technical support throughout the system analysis, design, and implementation stages of this project. His guidance helped me structure this application according to industry standards while keeping it simple, efficient, and user-friendly.

I also extend my gratitude to the faculty members of the Department of Computer Applications for teaching core computer science principles, database concepts, and modern software engineering methodologies.

Developing **PhysioCare** has been an enriching practical learning journey. It allowed me to gain hands-on experience in full-stack JavaScript engineering: building interactive Single Page Applications (SPA) with **React 18** and **Vite**, designing scalable REST APIs with **Node.js** and **Express.js**, integrating **Google Firebase Cloud Firestore** for real-time cloud data storage, and engineering a resilient local persistent fallback database.

Finally, I express my heartfelt thanks to my parents, family, and friends for their continuous encouragement and moral support during the completion of this project.

**Submitted By:**  
**Radadiya Kush Nitinbhai**  
Enrollment No.: **2504070100068**  
Department of Computer Applications, Silver Oak University

---

## INDEX / TABLE OF CONTENTS

| Sr. No. | Chapter / Topic Title | Page No. |
| :---: | :--- | :---: |
| **1** | Project Overview & Core Architecture | 3 |
| **2** | Need of the Project (Traditional Clinic vs. PhysioCare System) | 5 |
| **3** | Software Requirement Specification (SRS) | 7 |
| **4** | Tools & Technology Stack (Explained in Easy Language) | 10 |
| **5** | UML Diagrams Analysis (Use Case, Class, & Sequence Diagrams) | 13 |
| **6** | Entity-Relationship (ER) & Cloud NoSQL Schema Analysis | 17 |
| **7** | Complete Production Data Dictionary (Firestore Collections) | 19 |
| **8** | Application Module Walkthrough & Screenshots | 22 |
| **9** | Real-World Applications & Clinical Deployment | 26 |
| **10** | Expected System Outcomes & Healthcare Benefits | 28 |
| **11** | Future Enhancements & System Roadmap | 29 |
| **12** | Conclusion | 30 |
| **13** | Bibliography & References | 31 |

---

## 1. Project Overview & Core Architecture

### 1.1 What is PhysioCare?
**PhysioCare** is a modern, full-stack hospital management web application specifically tailored for **Physiotherapy Clinics, Rehabilitation Centers, and Orthopedic Therapy Hospitals**. 

Unlike general hospital systems that focus primarily on one-time OPD prescriptions, physiotherapy treatments require **continuous multi-week care, daily attendance tracking, morning and evening treatment shifts, personalized therapy plans (Monthly or Per-Session), and ongoing fee recovery tracking**. 

Traditional physiotherapy clinics struggle with manual paper files, missed appointments, lost billing records, and lack of real-time visibility into daily patient volume. **PhysioCare** replaces these outdated methods with a centralized, web-based digital platform that automates patient registration, shift scheduling, daily attendance logging, monthly billing invoices, and financial reporting.

---

### 1.2 Core System Architecture
PhysioCare is engineered using a **Decoupled Client-Server Fullstack Architecture** with a **Hybrid Cloud Database Engine**:

```mermaid
flowchart TD
    User(["Doctor / Clinic Staff / Receptionist"]) -->|Interacts with UI| ReactApp["Frontend: React 18 + Vite (SPA)"]
    ReactApp -->|HTTP REST API Requests JSON| ExpressServer["Backend: Node.js + Express.js API (Port 5000)"]
    
    subgraph DataLayer ["Resilient Hybrid Data Storage Layer"]
        ExpressServer -->|Primary Storage: Live Cloud Sync| Firestore[("Google Firebase Cloud Firestore (NoSQL)")]
        ExpressServer -.->|Automatic Fallback if Offline| LocalStore[("Local Persistent Store (server/data/db.json)")]
    end
    
    Firestore -.->|Syncs Data Across Devices| CloudConsole["Firebase Web Console (Real-time Cloud Monitoring)"]
```

#### Key Architectural Pillars:
1. **Frontend Presentation Layer (React 18 + Vite)**:
   A lightweight, reactive Single Page Application (SPA) delivering instant page transitions without reloading. It features an interactive clinic dashboard, clean patient directory tables, search and shift filters, and live revenue analytics.
2. **Backend Application Layer (Node.js + Express.js)**:
   A RESTful API server handling business logic, validating incoming medical details, managing shift operational hours, and generating monthly billing invoices automatically when a patient registers.
3. **Resilient Hybrid Database Layer (Google Firebase Firestore + JSON Engine)**:
   * **Primary Database**: Connects directly to **Google Firebase Cloud Firestore**, saving patient profiles, attendance logs, and fee receipts to Google's cloud infrastructure in real-time.
   * **Resilient Fallback Engine**: If internet connectivity is interrupted or Firebase rules deny access, the backend **automatically switches to a local persistent JSON file (`server/data/db.json`)**. The clinic never faces downtime, 500 crashes, or data loss.

---

## 2. Need of the Project (Traditional Clinic vs. PhysioCare System)

### 2.1 Limitations of the Traditional Manual System
In most physiotherapy clinics and rehabilitation centers today, administrative tasks are handled manually using physical paper registers, notebooks, and standalone spreadsheets. This leads to several major problems:

1. **Scattered Patient History & Lost Files**:
   Paper registration cards easily get misplaced, damaged, or torn over weeks of daily treatment. When a patient returns after a gap, doctors cannot quickly review their past diagnosis or therapy progress.
2. **Attendance Tracking Headaches**:
   Physiotherapy requires continuous attendance across Morning and Evening shifts. Checking who attended today, who skipped, and calculating monthly therapy sessions manually from paper registers is time-consuming and error-prone.
3. **Uncollected Fees and Payment Disputes**:
   Patients often pay in installments (Cash, UPI, or Card). Tracking pending dues, payment dates, and overdue monthly renewals on paper causes financial leakage and awkward disputes with patients.
4. **Lack of Daily Operational Insights**:
   Clinic owners and chief physiotherapists cannot easily see how many patients arrived today, current monthly revenue, or shift capacity without counting register rows by hand at the end of each week.

---

### 2.2 Strategic Advantages of the Proposed PhysioCare System

| Dimension | Traditional Manual System | PhysioCare Digital Platform |
| :--- | :--- | :--- |
| **Patient Registration** | Handwritten paper cards and registers | Instant digital registration with auto-generated ID (`P-1001`) |
| **Medical Diagnosis Storage** | Brief notes on paper slips, easily lost | Permanent digital diagnostic profile with condition history |
| **Shift Management** | Confusion between morning & evening slots | Clear shift allocation (Morning / Evening) with live filters |
| **Daily Attendance** | Manual ticks on physical paper books | 1-click check-in with exact timestamp logging (`08:42 AM`) |
| **Fee Invoice Generation** | Hand-written paper receipts | Automatic monthly invoice generation upon patient registration |
| **Payment Status Tracking** | Manual bookkeeping; uncollected dues | Live status toggles (`Paid` / `Pending`) with payment modes |
| **Financial Analytics** | End-of-month manual calculator math | Instant dashboard analytics: Revenue, pending dues, collection rate |
| **Data Reliability & Backup** | Zero backup; fire or spill risks | Dual storage: Live Firebase Cloud Firestore + Local JSON backup |

---

## 3. Software Requirement Specification (SRS)

### 3.1 Functional Requirements

* **FR-1: Patient Registration & Profile Management**:
  The system shall allow staff to register new patients by providing Name, Age, Gender, Contact Number, Treatment Shift (Morning/Evening), Therapy Plan (Monthly/Per-Session), Treatment Fee (INR), and Medical Diagnosis (e.g., Cervical Spondylosis, Frozen Shoulder). The system shall assign a unique ID (e.g., `P-1008`).
* **FR-2: Dynamic Patient Directory & Real-Time Search**:
  The system shall provide an interactive directory where patients can be searched instantly by name, ID number, phone number, or diagnostic keyword. Staff can filter patients by shift (`All`, `Morning`, `Evening`).
* **FR-3: Patient Profile Editing & Deletion**:
  Authorized administrators shall be able to update contact details, fee amounts, and diagnostic notes, or archive/delete inactive patient records along with their associated historical entries.
* **FR-4: Daily Shift-Wise Attendance Logging**:
  Staff shall record daily attendance by date and shift. Clicking a patient's status toggles them between `Present` and `Absent`, recording check-in timestamps automatically.
* **FR-5: Automatic Monthly Billing & Invoicing**:
  When a patient is enrolled, the system shall automatically create a corresponding fee record for the active month. Staff can record payments via UPI, Cash, or Card, noting the exact payment date.
* **FR-6: Clinic Dashboard & Executive Analytics**:
  The main dashboard shall compute and present real-time KPIs: Total Registered Patients, Present Today, Monthly Revenue Collected (₹), Active Treatment Sessions, and Weekly Attendance trend charts.
* **FR-7: Clinic Settings & Operational Configuration**:
  The administrator shall configure clinic metadata, including Clinic Name, Chief Doctor Name, Contact Phone, Email, Physical Address, and Operating Shift Hours.

---

### 3.2 Non-Functional Requirements

* **Simplicity & Usability**: The user interface is clean, intuitive, and high-contrast, requiring zero special training for clinic receptionists or doctors.
* **High Performance**: Lightweight API responses (< 50ms) and instant client-side filtering powered by React hooks and Vite.
* **Data Reliability & Zero Downtime**: Seamless failover between Google Firebase Cloud Firestore and local persistent storage guarantees 100% clinic uptime.
* **Cross-Device Compatibility**: Responsive layout optimized for desktop computers, clinical tablets, and mobile smartphones.
* **Security & Input Validation**: Validation of required medical fields, sanitization of numeric amounts, and strict JSON body parsing.

---

### 3.3 Hardware & Software Specifications

#### Software Specifications
* **Operating System**: Windows 10 / 11, macOS, or Linux
* **Programming Language**: JavaScript (Modern ECMAScript 2024 / ES6+)
* **Frontend Framework**: React 18.3.1
* **Frontend Tooling**: Vite 6.0 (Build tool & development server)
* **Styling & UI**: CSS3 Custom Properties (Modern Glassmorphic UI) & Lucide React Icons
* **Backend Runtime**: Node.js (v20.x / v24.x)
* **Backend Framework**: Express.js 4.21
* **Cloud Database**: Google Firebase Cloud Firestore (SDK v11.0.2)
* **Local Fallback Database**: File-based JSON Database Engine (`server/data/db.json`)

#### Hardware Specifications
* **Processor**: Intel Core i3 / AMD Ryzen 3 or higher
* **RAM**: Minimum 4 GB (8 GB recommended for simultaneous development)
* **Hard Disk Storage**: 500 MB free disk space for project code and local database
* **Display Resolution**: 1366 × 768 minimum (1920 × 1080 Full HD recommended)
* **Internet Connection**: Broadband connection for Firebase Cloud Sync (offline fallback functions without internet)

---

## 4. Tools & Technology Stack (Explained in Easy Language)

This section explains each technology used in the project in simple, clear language so that any academic reviewer or technical guide can easily understand why each tool was selected.

```mermaid
mindmap
  root((PhysioCare Tech Stack))
    Frontend
      React 18
      Vite 6
      Lucide Icons
      Modern CSS3
    Backend
      Node.js
      Express.js
      REST API Architecture
    Database
      Google Firebase Firestore
      Local JSON Failover Engine
    Language
      JavaScript ES6+
```

### 4.1 Programming Language: JavaScript (ES6+)
* **What it is**: The most widely used programming language for modern web applications.
* **Why used in PhysioCare**: Using JavaScript across both the frontend (React) and the backend (Node.js) creates a **Universal Full-Stack JavaScript environment**. This means data models, JSON objects, and date utilities are shared seamlessly without needing translation between different languages.

### 4.2 Frontend: React 18
* **What it is**: A modern JavaScript component library developed by Meta (Facebook) for building responsive user interfaces.
* **Why used in PhysioCare**:
  * **Component-Based Structure**: The navigation sidebar, patient cards, statistics counters, and modal forms are built as reusable components.
  * **React State Hooks (`useState`, `useEffect`, `useMemo`)**: When staff registers a patient or marks attendance, the UI updates **instantaneously without refreshing the entire web page**.
  * **Fast Virtual DOM**: Ensures smooth performance even when searching through large lists of patients.

### 4.3 Build Tool: Vite
* **What it is**: A next-generation frontend development server and bundler.
* **Why used in PhysioCare**: Traditional build tools (like Webpack) can be slow to start. Vite uses native browser ES-Modules to provide **instant server start** and **sub-second Hot Module Replacement (HMR)**, speeding up development and resulting in a lightweight production build.

### 4.4 Backend: Node.js & Express.js
* **Node.js**: An asynchronous runtime environment that executes JavaScript on the backend server outside a web browser. It is non-blocking, meaning it can process dozens of clinic requests at the same time without slowing down.
* **Express.js**: A lightweight web framework for Node.js. It organizes backend routes into clean REST API endpoints (`/api/patients`, `/api/attendance`, `/api/fees`, `/api/dashboard`, `/api/health`).

### 4.5 Cloud Database: Google Firebase Cloud Firestore
* **What it is**: A cloud-hosted, NoSQL document-oriented database provided by Google Cloud.
* **Why used in PhysioCare**:
  * **Zero Server Maintenance**: Google handles database hosting, scaling, backups, and security.
  * **Document & Collection Structure**: Data is stored as JSON documents inside collections (`patients`, `attendance`, `fees`, `settings`), making it fast and flexible for healthcare records.
  * **Accessible Anywhere**: Clinic records are accessible securely from the clinic desktop, doctor's laptop, or smartphone.

### 4.6 Resilient Offline Engine: Local JSON Fallback Store
* **What it is**: A custom file-based storage engine (`server/data/db.json`).
* **Why used in PhysioCare**: In many real-world hospitals, internet outages occur. If Firebase is temporarily unreachable, PhysioCare **automatically saves everything locally to `db.json`**. Once the internet or rules are restored, data can be synced back to the cloud. The hospital **never stops working**.

---

## 5. UML Diagrams Analysis

### 5.1 Use Case Diagram Analysis
The **Use Case Diagram** defines the interactions between human actors and the primary features of the PhysioCare management system:

* **Receptionist / Front Desk Staff**: Registers new patients, searches records, updates contact info, takes daily shift attendance, and records fee payments.
* **Physiotherapist / Doctor**: Reviews patient medical diagnosis, checks daily attendance logs, and monitors ongoing treatment sessions.
* **Clinic Administrator**: Inspects dashboard revenue analytics, sets operational shift hours, and oversees hospital billing.

```
+-----------------------------------------------------------------------------------------+
|                               PhysioCare Management System                              |
|                                                                                         |
|       ( Receptionist / Staff )                   ( Physiotherapist / Doctor )           |
|                  \                                            /                         |
|                   \---> [ Register & Manage Patients ] <-----/                          |
|                    \                                        /                           |
|                     --> [ Track Daily Attendance & Shifts ]                             |
|                    /                                                                    |
|                   /---> [ Generate Monthly Fee Invoices ]                               |
|                  /                                        \                             |
|                 /-----> [ Process & Record Payments ]      \                            |
|                                                             \                           |
|                         [ View Dashboard Analytics ] <-------+-- ( Administrator )      |
|                                                              /                          |
|                         [ Configure Clinic Settings ] <-----/                           |
+-----------------------------------------------------------------------------------------+
```

*(Refer to Chapter 8, Figure 8.1 for the detailed visual diagram image submitted with the project).*

---

### 5.2 Class Diagram Analysis
The **Class Diagram** outlines the object-oriented structure of the backend models and services:

```mermaid
classDiagram
    class Patient {
        +String id
        +String name
        +int age
        +String gender
        +String phone
        +String shift
        +String plan
        +double fee
        +String status
        +String diagnosis
        +String joined
        +String createdAt
        +create()
        +update()
        +delete()
    }

    class AttendanceRecord {
        +String id
        +String patientId
        +String date
        +String status
        +String shift
        +String checkIn
        +String updatedAt
        +recordAttendance()
        +getByDate()
    }

    class FeeInvoice {
        +String id
        +String patientId
        +String month
        +double amount
        +String status
        +String paidDate
        +String paymentMode
        +generateInvoice()
        +markPaid()
    }

    class ClinicSettings {
        +String clinicName
        +String administrator
        +String phone
        +String email
        +String address
        +String morningShiftStart
        +String morningShiftEnd
        +String eveningShiftStart
        +String eveningShiftEnd
        +updateSettings()
    }

    Patient "1" --> "0..*" AttendanceRecord : tracks daily
    Patient "1" --> "0..*" FeeInvoice : bills monthly
```

---

### 5.3 Sequence Diagrams Analysis

#### A. Patient Registration & Automatic Billing Sequence
This diagram shows the sequence of events when clinic staff registers a new patient:

```mermaid
sequenceDiagram
    autonumber
    actor Staff as Receptionist / Staff
    participant UI as React 18 Frontend
    participant API as Express.js Backend
    participant DB as Google Firestore
    participant Local as Local db.json

    Staff->>UI: Enters Patient details (Name, Shift, Fee, Diagnosis)
    UI->>API: POST /api/patients (JSON Payload)
    API->>API: Generate Unique Patient ID (e.g. P-1008)
    API->>API: Generate Monthly Fee Invoice (Pending)
    
    alt Firebase Firestore is Active
        API->>DB: setDoc("patients/P-1008", patientData)
        API->>DB: setDoc("fees/FEE-...", invoiceData)
        DB-->>API: Write Confirmed (Success)
    else Firestore Unavailable (Offline)
        API->>Local: saveToLocalStore(patientData, invoiceData)
        Local-->>API: Saved to Disk
    end

    API-->>UI: HTTP 201 Created (Patient & Invoice Data)
    UI-->>Staff: Shows "Patient Registered Successfully!" Toast
    UI->>UI: Updates Patient Table & Dashboard Counters
```

#### B. Daily Attendance Check-In Sequence
This diagram depicts the recording of daily patient attendance:

```mermaid
sequenceDiagram
    autonumber
    actor Staff as Receptionist / Doctor
    participant UI as React 18 Frontend
    participant API as Express.js Backend
    participant DB as Google Firestore

    Staff->>UI: Clicks "Mark Present" on Patient Row
    UI->>API: POST /api/attendance { patientId, shift, date, status: "Present" }
    API->>API: Compute Current Time (e.g., "09:30 AM")
    API->>DB: setDoc("attendance/ATT-...", record)
    DB-->>API: Stored Successfully
    API-->>UI: HTTP 200 OK (Updated Attendance Record)
    UI-->>Staff: Row turns Green with Timestamp "09:30 AM"
    UI->>UI: Updates "Present Today" Counter on Dashboard
```

---

## 6. Entity-Relationship (ER) & Cloud NoSQL Schema Analysis

Unlike traditional SQL databases that require strict foreign key tables and rigid column widths, **Google Firebase Cloud Firestore** is a NoSQL Document Store. Data is grouped logically into **Collections** containing flexible **JSON Documents**.

```mermaid
erDiagram
    PATIENTS ||--o{ ATTENDANCE : "has daily"
    PATIENTS ||--o{ FEES : "billed through"
    SETTINGS ||--|| CLINIC : "configures"

    PATIENTS {
        string id PK "Unique Patient ID (e.g. P-1001)"
        string name "Patient Full Name"
        number age "Age in Years"
        string gender "Male / Female / Other"
        string phone "Contact Mobile Number"
        string shift "Morning / Evening"
        string plan "Monthly / Per Session"
        number fee "Monthly or Per-Session Fee (INR)"
        string status "Active / Discharged"
        string diagnosis "Medical Condition / Joint / Spine"
        string joined "Enrollment Date (YYYY-MM-DD)"
        string createdAt "ISO 8601 Timestamp"
    }

    ATTENDANCE {
        string id PK "Unique Attendance ID (ATT-...)"
        string patientId FK "References PATIENTS.id"
        string date "Date of Session (YYYY-MM-DD)"
        string status "Present / Absent"
        string shift "Morning / Evening"
        string checkIn "Time String (e.g. 08:42 AM)"
        string updatedAt "Timestamp"
    }

    FEES {
        string id PK "Unique Invoice ID (FEE-...)"
        string patientId FK "References PATIENTS.id"
        string month "Billing Month (e.g. October 2026)"
        number amount "Billed Fee Amount (INR)"
        string status "Paid / Pending"
        string paidDate "Settlement Date"
        string paymentMode "UPI / Cash / Card"
    }

    SETTINGS {
        string id PK "Document: clinic_profile"
        string clinicName "Hospital / Clinic Name"
        string administrator "Chief Doctor / Admin"
        string phone "Official Phone Number"
        string email "Official Contact Email"
        string address "Clinic Physical Location"
        string morningShiftStart "Morning Start Time"
        string morningShiftEnd "Morning End Time"
        string eveningShiftStart "Evening Start Time"
        string eveningShiftEnd "Evening End Time"
    }
```

### Cardinality Rules:
1. **One Patient to Many Attendance Records (1:N)**: A patient visits the clinic across multiple days and shifts. Each session creates an attendance entry referencing `patientId`.
2. **One Patient to Many Fee Invoices (1:N)**: A patient enrolled for several months receives a new fee invoice for each billing cycle (`October 2026`, `November 2026`, etc.).
3. **One Clinic Profile Document (1:1)**: A singleton configuration document storing clinic operating hours and contact details.

---

## 7. Complete Production Data Dictionary

The PhysioCare database consists of four production collections in Google Firebase Cloud Firestore (with matching structures in the local JSON persistent database):

### 7.1 Collection: `patients` (Patient Demographics & Therapy Profiles)
| Field Name | Data Type | Constraint | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `id` | String | Primary Key (Unique) | Unique Patient identifier | `"P-1001"` |
| `name` | String | Required | Full legal name of the patient | `"Riya Patel"` |
| `age` | Number | Required (> 0) | Age of the patient in years | `29` |
| `gender` | String | Required | Gender identity (`Male` / `Female` / `Other`) | `"Female"` |
| `phone` | String | Required | Contact mobile number | `"+91 98765 43210"` |
| `shift` | String | Required | Treatment slot (`Morning` / `Evening`) | `"Morning"` |
| `plan` | String | Required | Billing tier (`Monthly` / `Per Session`) | `"Monthly"` |
| `fee` | Number | Required (>= 0) | Therapy treatment fee in INR (₹) | `1800` |
| `status` | String | Default: `"Active"` | Current status (`Active` / `Discharged`) | `"Active"` |
| `diagnosis` | String | Required | Medical diagnosis or injury note | `"Cervical Spondylosis"` |
| `joined` | String | Date string | Date patient joined the hospital | `"2026-08-01"` |
| `createdAt` | String | ISO Timestamp | System registration timestamp | `"2026-08-01T09:00:00.000Z"` |

---

### 7.2 Collection: `attendance` (Daily Shift Attendance Records)
| Field Name | Data Type | Constraint | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `id` | String | Primary Key (Unique) | Unique attendance log identifier | `"ATT-1"` |
| `patientId` | String | Foreign Reference | Patient ID reference | `"P-1001"` |
| `date` | String | YYYY-MM-DD | Date of the therapy session | `"2026-10-24"` |
| `status` | String | Required | Attendance status (`Present` / `Absent`) | `"Present"` |
| `shift` | String | Required | Shift during check-in (`Morning` / `Evening`) | `"Morning"` |
| `checkIn` | String | Time format | Exact arrival time timestamp | `"08:42 AM"` |
| `updatedAt` | String | ISO Timestamp | Last modification timestamp | `"2026-10-24T03:12:00.000Z"` |

---

### 7.3 Collection: `fees` (Billing Invoices & Revenue Records)
| Field Name | Data Type | Constraint | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `id` | String | Primary Key (Unique) | Unique invoice billing identifier | `"FEE-1"` |
| `patientId` | String | Foreign Reference | Patient ID associated with fee | `"P-1001"` |
| `month` | String | Required | Billing cycle period | `"October 2026"` |
| `amount` | Number | Required (>= 0) | Total fee invoice amount (₹) | `1800` |
| `status` | String | Required | Payment status (`Paid` / `Pending`) | `"Paid"` |
| `paidDate` | String | Optional | Date payment was settled | `"2026-10-22"` |
| `paymentMode` | String | Optional | Payment mode (`UPI` / `Cash` / `Card`) | `"UPI"` |

---

### 7.4 Collection: `settings` (Clinic Profile & Shift Schedule)
| Field Name | Data Type | Constraint | Description | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `clinicName` | String | Required | Official hospital / clinic name | `"PhysioCare Advanced Rehabilitation Hospital"` |
| `administrator` | String | Required | Chief Doctor / Clinic Director | `"Dr. Kush Radadiya"` |
| `phone` | String | Required | Official clinic landline / mobile | `"+91 98765 43210"` |
| `email` | String | Required | Official clinic contact email | `"admin@physiocare.clinic"` |
| `address` | String | Required | Physical hospital address | `"Ahmedabad, Gujarat, India"` |
| `morningShiftStart` | String | Time string | Start time of Morning OPD | `"08:00 AM"` |
| `morningShiftEnd` | String | Time string | End time of Morning OPD | `"01:00 PM"` |
| `eveningShiftStart` | String | Time string | Start time of Evening OPD | `"05:00 PM"` |
| `eveningShiftEnd` | String | Time string | End time of Evening OPD | `"09:00 PM"` |

---

## 8. Application Module Walkthrough & Screenshots

This section presents the actual user interface of the implemented PhysioCare system, showcasing real clinical workflows.

---

### 8.1 UML Use Case Diagram
The following diagram illustrates the roles and use cases implemented across receptionists, doctors, and clinic administrators:

![Use Case Diagram](/C:/Users/kushr/.gemini/antigravity/brain/b41b873a-b94c-4f4e-baa4-922cfa16d0e0/report_images/use_case_diagram.png)  
*Figure 8.1: UML Use Case Diagram for PhysioCare Hospital Management System*

**Key Highlights**:
* **Receptionist**: Handles patient enrollment, shift assignment, and payment collection.
* **Physiotherapist / Doctor**: Focuses on patient rehabilitation, diagnostic tracking, and daily shift attendance.
* **Administrator**: Configures clinic shift timings, monitors revenue collection, and analyzes treatment volume.

---

### 8.2 Executive Clinic Dashboard
The dashboard provides an instant overview of the clinic's daily operational and financial status:

![Executive Clinic Dashboard](/C:/Users/kushr/.gemini/antigravity/brain/b41b873a-b94c-4f4e-baa4-922cfa16d0e0/report_images/dashboard.png)  
*Figure 8.2: PhysioCare Live Executive Dashboard*

**Key Features Shown**:
1. **Welcome Header**: Displays greeting for the chief administrator (**Dr. Kush Radadiya**).
2. **Top Metric Cards**:
   * **Total Registered Patients**: Shows total patient count broken down into Morning and Evening shifts.
   * **Present Today**: Real-time counter of checked-in patients for today's sessions.
   * **Monthly Income Collected**: Total revenue collected for the active month (₹8,300).
   * **Active Sessions**: Number of patients undergoing active therapy treatment plans.
3. **Weekly Attendance Overview**: Visual bar chart tracking daily patient volume across Monday to Saturday.
4. **Clinic Shift Schedule**: Side widget indicating operating hours for Morning OPD, Mid-Day Rehab, and Evening OPD.
5. **Database Status Pill**: Live indicator in the top right displaying connection to the persistent database engine.

---

### 8.3 Patients Registry & Diagnostic Directory
The Patients Registry is the core clinical module where patient profiles are managed:

![Patients Registry](/C:/Users/kushr/.gemini/antigravity/brain/b41b873a-b94c-4f4e-baa4-922cfa16d0e0/report_images/patients_registry.png)  
*Figure 8.3: Patients Registry with Search, Shift Badges, & Diagnostic Notes*

**Key Features Shown**:
1. **Quick Search Bar**: Searches across patient name, phone number, and diagnosis (e.g., *Cervical Spondylosis*, *Lumbar Disc Herniation*, *Frozen Shoulder*, *Knee Osteoarthritis*, *Post-ACL Rehab*, *Sciatica*).
2. **Shift Filtering Tabs**: Quick-switch buttons (`All`, `Morning`, `Evening`) to filter patients arriving in the current shift.
3. **Profile Details**: Displays Patient ID avatar, phone number, treatment shift badge, therapy plan (Monthly/Per Session), and monthly fee amount.
4. **Action Controls**: Instant edit and delete icons for updating patient records.
5. **"+ Register Patient" Button**: Opens the patient enrollment modal.

---

### 8.4 Fee Management & Revenue Invoicing
The Fee Management module tracks all treatment billing, payment methods, and pending dues:

![Fee Management](/C:/Users/kushr/.gemini/antigravity/brain/b41b873a-b94c-4f4e-baa4-922cfa16d0e0/report_images/fee_management.png)  
*Figure 8.4: Fee Management, Collection Rates, & Patient Invoices*

**Key Features Shown**:
1. **Financial KPI Summary**:
   * **Collected Revenue**: ₹8,300 collected for October 2026.
   * **Pending Dues**: ₹600 in outstanding unpaid accounts.
   * **Collection Rate**: High-visibility percentage badge displaying **93.3%** collection efficiency.
2. **Patient Fee Invoices Table**:
   * Displays individual invoices with Treatment Plan, Amount (₹), Payment Mode (`UPI`, `Cash`, `Card`), and Payment Date.
   * **Status Badges**: High-contrast green **`Paid`** badges and red pending indicators.
   * **Action Button**: One-click **"Mark Unpaid / Mark Paid"** toggle to record instant settlements.

---

## 9. Real-World Applications & Clinical Deployment

PhysioCare is designed for practical, day-to-day deployment across several healthcare environments:

1. **Independent Physiotherapy & Rehab Clinics**:
   Provides private physical therapy practitioners with a modern web-based registry, replacing paper books and ensuring systematic records for every patient.
2. **Hospital Physiotherapy & Orthopedic Departments**:
   Can be deployed in hospital departments to manage inpatient and outpatient rehabilitation schedules, ensuring doctors know exactly which patients are scheduled for morning and evening therapy.
3. **Sports Medicine & Athletic Recovery Centers**:
   Sports injury clinics can track recovery milestones (e.g., Post-ACL rehabilitation, hamstring strains, rotator cuff injuries) and session-based billing.
4. **Geriatric Care & Paralysis Rehabilitation Centers**:
   Long-term elderly care facilities can maintain uninterrupted therapy attendance and generate recurring monthly invoices for family members.

---

## 10. Expected System Outcomes & Healthcare Benefits

Deploying PhysioCare brings concrete, measurable improvements to hospital workflow:

* **100% Elimination of Paper Register Loss**:
  All records are stored as structured JSON documents in Google Firebase Firestore and backed up locally, preventing accidental paper loss or physical damage.
* **Instant Record Retrieval**:
  Finding a patient's historical diagnosis or contact number takes under 2 seconds using the live search bar, compared to minutes of flipping through paper files.
* **Zero Double-Shift Confusion**:
  Clear shift categorisation (Morning: 8:00 AM – 1:00 PM; Evening: 5:00 PM – 9:00 PM) prevents clinic crowding and balances staff workload.
* **Over 90% Revenue Collection Rate**:
  The dedicated fee tracking screen immediately highlights unpaid balances, preventing missed collections and improving clinic cash flow.
* **Guaranteed Reliability**:
  Thanks to the hybrid database architecture, the clinic system remains functional even if internet connectivity drops temporarily.

---

## 11. Future Enhancements & System Roadmap

While the current PhysioCare system is fully functional and ready for clinic operations, the following future extensions are planned:

1. **WhatsApp & SMS Appointment Reminders**:
   Integrating WhatsApp Business API (Twilio / Meta Graph API) to automatically send therapy appointment reminders and payment receipts to patients.
2. **Exercise & Physiotherapy Prescription Module**:
   Allowing doctors to attach exercise diagrams and video rehabilitation links (e.g., neck stretches, lumbar strengthening exercises) to the patient profile.
3. **Patient Mobile Portal (React Native / PWA)**:
   A dedicated mobile app for patients to view their attendance history, upcoming session timings, and download digital payment receipts.
4. **Multi-Branch Clinic Support**:
   Enabling clinic owners with multiple branches across a city to switch between branches from a single unified administrator account.

---

## 12. Conclusion

The **PhysioCare Management System** has been successfully designed, implemented, tested, and validated as a comprehensive healthcare management solution for physiotherapy and rehabilitation hospitals.

By combining **React 18** and **Vite** on the frontend with **Node.js** and **Express.js** on the backend, PhysioCare delivers an intuitive, fast, and responsive user experience. Integrating **Google Firebase Cloud Firestore** ensures real-time cloud accessibility, while the **resilient local persistent fallback database** guarantees zero clinic downtime during network disruptions.

The application effectively automates patient registration, medical diagnosis logging, shift attendance tracking, monthly billing invoices, and executive revenue reporting. Developing this capstone project provided deep practical experience across the modern software engineering lifecycle — including requirements gathering, UML architectural design, RESTful API implementation, NoSQL data modeling, and full-stack cloud deployment — fulfilling all curriculum objectives of the Master of Computer Applications (MCA) program at Silver Oak University.

---

## 13. Bibliography & References

### Technical Documentation & Standards
1. **React Documentation**: React 18 Component Lifecycle, State Hooks (`useState`, `useEffect`, `useMemo`) — [https://react.dev](https://react.dev)
2. **Node.js Official Documentation**: Asynchronous Runtime Architecture & Event Loop — [https://nodejs.org](https://nodejs.org)
3. **Express.js Reference**: REST API Middleware and Routing Architecture — [https://expressjs.com](https://expressjs.com)
4. **Google Firebase Documentation**: Cloud Firestore NoSQL Database Guides, Web SDK v11 — [https://firebase.google.com/docs/firestore](https://firebase.google.com/docs/firestore)
5. **Vite Official Documentation**: Next Generation Frontend Tooling — [https://vite.dev](https://vite.dev)
6. **Lucide Icons**: Modern Healthcare & UI Icon Library — [https://lucide.dev](https://lucide.dev)
7. **MDN Web Docs**: JavaScript ES6+ Specifications, Fetch API, and Modern DOM Standards — [https://developer.mozilla.org](https://developer.mozilla.org)

### University Guidelines
8. **Silver Oak University**, Department of Computer Applications, *MCA Capstone Project Guidelines and Laboratory Manual*, Ahmedabad, Academic Year 2025–2026.

---

<br/>

```
+-----------------------------------------------------------------------------------------+
|                                                                                         |
|                                       THANK YOU!                                        |
|                                                                                         |
|                                      PhysioCare                                         |
|                 Advanced Physiotherapy & Rehabilitation Hospital Management System      |
|                                                                                         |
|                      Submitted By: Radadiya Kush Nitinbhai (2504070100068)              |
|                                 MCA Division (B)                                        |
|                                                                                         |
|                           Under Guidance of: Prof. Akashgiri Goswami                    |
|                        Department of Computer Applications                              |
|                          Silver Oak University, Ahmedabad                               |
|                                                                                         |
+-----------------------------------------------------------------------------------------+
```
