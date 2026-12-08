import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence } from "framer-motion";
import {
  Activity,
  LayoutDashboard,
  Users,
  ClipboardCheck,
  Wallet,
  CalendarDays,
  BarChart3,
  Settings,
  Menu,
  X,
  Plus,
  Search,
  Bell,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Sun,
  Moon,
  Stethoscope,
  Edit2,
  Trash2,
  RefreshCw,
  CreditCard,
  Check,
  Box,
  CalendarClock,
  TrendingUp,
  Download,
  Printer,
  Sparkles
} from "lucide-react";
import "./styles.css";
import {
  getTodayString,
  getCurrentMonthString,
  initialDefaultSettings,
  loadLocalState,
  saveLocalState,
  exportCSV
} from "./data/clinicStorage";
import { RehabAnatomy3D } from "./components/three/RehabAnatomy3D";
import { TiltCard, AnimatedPage } from "./components/ui/MotionPrimitives";
import {
  RehabLab3DPage,
  AppointmentsPage,
  RecoveryTrackerPage
} from "./components/ClinicSections";

const API = "http://localhost:5000/api";

function App() {
  const initialState = useMemo(() => loadLocalState(), []);

  const [page, setPage] = useState("Dashboard");
  const [mobile, setMobile] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("physiocare_theme") === "dark");

  const [patients, setPatients] = useState(initialState.patients || []);
  const [attendanceRecords, setAttendanceRecords] = useState(initialState.attendanceRecords || []);
  const [feeRecords, setFeeRecords] = useState(initialState.feeRecords || []);
  const [appointments, setAppointments] = useState(initialState.appointments || []);
  const [settings, setSettings] = useState(initialState.settings || initialDefaultSettings);

  const [search, setSearch] = useState("");
  const [shiftFilter, setShiftFilter] = useState("All");
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [deleteConfirmPatient, setDeleteConfirmPatient] = useState(null);
  const [paymentModalFee, setPaymentModalFee] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);

  const [apiOnline, setApiOnline] = useState(false);
  const [dbType, setDbType] = useState("Cloud Sync");
  const [toast, setToast] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
    localStorage.setItem("physiocare_theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // Persist local state on every change so Cloudflare deployment works 100% offline/client-side too
  useEffect(() => {
    saveLocalState({
      patients,
      attendanceRecords,
      feeRecords,
      appointments,
      settings
    });
  }, [patients, attendanceRecords, feeRecords, appointments, settings]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  // Optional local Express API sync (gracefully falls back to Cloud LocalStorage mode)
  const refreshAllData = async () => {
    try {
      const res = await fetch(`${API}/health`);
      if (!res.ok) throw new Error("Offline");
      const data = await res.json();
      if (data.success) {
        setApiOnline(true);
        setDbType(data.databaseType || "Connected");
        const [pRes, aRes, fRes, sRes] = await Promise.all([
          fetch(`${API}/patients`),
          fetch(`${API}/attendance`),
          fetch(`${API}/fees`),
          fetch(`${API}/settings`)
        ]);
        const [pData, aData, fData, sData] = await Promise.all([
          pRes.json(),
          aRes.json(),
          fRes.json(),
          sRes.json()
        ]);
        if (pData.success && pData.data.length) setPatients(pData.data);
        if (aData.success && aData.data.length) setAttendanceRecords(aData.data);
        if (fData.success && fData.data.length) setFeeRecords(fData.data);
        if (sData.success) setSettings(sData.data);
      }
    } catch {
      setApiOnline(false);
      setDbType("Cloud Storage");
    }
  };

  useEffect(() => {
    refreshAllData();
  }, []);

  // Computed live dashboard metrics
  const dashboardData = useMemo(() => {
    const today = getTodayString();
    const presentToday = attendanceRecords.filter(
      (a) => a.date === today && a.status === "Present"
    ).length;
    const monthlyIncome = feeRecords
      .filter((f) => f.status === "Paid")
      .reduce((sum, f) => sum + Number(f.amount || 0), 0);
    const morningPatients = patients.filter((p) => p.shift === "Morning").length;
    const eveningPatients = patients.filter((p) => p.shift === "Evening").length;
    const activeSessions = patients.filter((p) => p.status === "Active").length;

    return {
      totalPatients: patients.length,
      presentToday,
      monthlyIncome,
      activeSessions,
      morningPatients,
      eveningPatients,
      weeklyStats: [
        { day: "Mon", count: Math.max(2, activeSessions - 1) },
        { day: "Tue", count: activeSessions },
        { day: "Wed", count: Math.max(2, activeSessions - 2) },
        { day: "Thu", count: presentToday || activeSessions },
        { day: "Fri", count: activeSessions },
        { day: "Sat", count: activeSessions + 1 },
        { day: "Sun", count: Math.max(1, Math.floor(activeSessions / 2)) }
      ]
    };
  }, [patients, attendanceRecords, feeRecords]);

  // Notifications derived from live clinic state
  const notifications = useMemo(() => {
    const pendingFees = feeRecords.filter((f) => f.status !== "Paid");
    const scheduledApts = appointments.filter((a) => a.status === "Scheduled");
    const list = [];
    if (pendingFees.length > 0) {
      list.push({
        id: "n-fees",
        title: `${pendingFees.length} Pending Fee Invoice(s)`,
        detail: `₹ ${pendingFees.reduce((s, f) => s + Number(f.amount || 0), 0).toLocaleString()} awaiting collection`,
        action: () => {
          setPage("Fees");
          setShowNotifications(false);
        }
      });
    }
    if (scheduledApts.length > 0) {
      list.push({
        id: "n-apts",
        title: `${scheduledApts.length} Upcoming Therapy Session(s)`,
        detail: `Next: ${scheduledApts[0].patientName} at ${scheduledApts[0].time}`,
        action: () => {
          setPage("Appointments");
          setShowNotifications(false);
        }
      });
    }
    list.push({
      id: "n-3d",
      title: "3D Rehab Lab Ready",
      detail: "Interactive Spine, Joint & Pulse models available",
      action: () => {
        setPage("3D Rehab Lab");
        setShowNotifications(false);
      }
    });
    return list;
  }, [feeRecords, appointments]);

  // Filtered patients
  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      if (shiftFilter !== "All" && p.shift !== shiftFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      const haystack = `${p.name} ${p.id} ${p.phone} ${p.diagnosis || ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [patients, search, shiftFilter]);

  // Add Patient
  const handleAddPatient = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const newPatient = {
      id: `P-${1001 + patients.length}`,
      name: formData.get("name"),
      age: Number(formData.get("age")),
      gender: formData.get("gender") || "Other",
      phone: formData.get("phone"),
      shift: formData.get("shift") || "Morning",
      plan: formData.get("plan") || "Monthly",
      fee: Number(formData.get("fee")) || 0,
      diagnosis: formData.get("diagnosis") || "General Physiotherapy",
      status: "Active",
      painScore: 5,
      mobilityPct: 65,
      sessionsCompleted: 0,
      totalSessions: 15,
      joined: getTodayString()
    };

    try {
      if (apiOnline) {
        const res = await fetch(`${API}/patients`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newPatient)
        });
        const data = await res.json();
        if (data.success) {
          setPatients((prev) => [data.data, ...prev]);
        }
      } else {
        setPatients((prev) => [newPatient, ...prev]);
      }
    } catch {
      setPatients((prev) => [newPatient, ...prev]);
    }

    // Automatically create pending fee invoice for new patient
    setFeeRecords((prev) => [
      {
        id: `FEE-${Date.now().toString().slice(-4)}`,
        patientId: newPatient.id,
        patientName: newPatient.name,
        plan: newPatient.plan,
        month: getCurrentMonthString(),
        amount: newPatient.fee,
        status: "Pending",
        paymentMode: "",
        paidDate: ""
      },
      ...prev
    ]);

    setShowAddPatient(false);
    form.reset();
    notify(`Patient ${newPatient.name} registered & fee invoice created!`);
  };

  // Edit Patient
  const handleEditPatient = async (e) => {
    e.preventDefault();
    if (!editingPatient) return;
    const form = e.currentTarget;
    const formData = new FormData(form);
    const updatedData = {
      name: formData.get("name"),
      age: Number(formData.get("age")),
      gender: formData.get("gender"),
      phone: formData.get("phone"),
      shift: formData.get("shift"),
      plan: formData.get("plan"),
      fee: Number(formData.get("fee")),
      status: formData.get("status"),
      diagnosis: formData.get("diagnosis")
    };

    setPatients((prev) =>
      prev.map((p) => (p.id === editingPatient.id ? { ...p, ...updatedData } : p))
    );
    setEditingPatient(null);
    notify("Patient profile updated!");
  };

  // Delete Patient
  const handleDeletePatient = async () => {
    if (!deleteConfirmPatient) return;
    const id = deleteConfirmPatient.id;
    setPatients((prev) => prev.filter((p) => p.id !== id));
    setDeleteConfirmPatient(null);
    notify(`Patient ${deleteConfirmPatient.name} removed`);
  };

  // Toggle Attendance
  const handleToggleAttendance = async (patient, targetDate, currentStatus) => {
    const nextStatus = currentStatus === "Present" ? "Absent" : "Present";
    const date = targetDate || getTodayString();

    setAttendanceRecords((prev) => {
      const existing = prev.find((a) => a.patientId === patient.id && a.date === date);
      const updated = {
        id: existing ? existing.id : `ATT-${Date.now()}`,
        patientId: patient.id,
        date,
        status: nextStatus,
        shift: patient.shift,
        checkIn:
          nextStatus === "Present"
            ? new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
            : "—"
      };
      return existing
        ? prev.map((a) => (a.patientId === patient.id && a.date === date ? updated : a))
        : [updated, ...prev];
    });
    notify(`${patient.name} marked ${nextStatus}`);
  };

  // Receive / Toggle Fee Payment with Payment Mode
  const handleConfirmFeePayment = (feeRecord, mode) => {
    const updateBody = {
      status: "Paid",
      paidDate: getTodayString(),
      paymentMode: mode || "UPI"
    };
    setFeeRecords((prev) =>
      prev.map((f) => (f.id === feeRecord.id ? { ...f, ...updateBody } : f))
    );
    setPaymentModalFee(null);
    notify(`Payment of ₹${Number(feeRecord.amount).toLocaleString()} received via ${updateBody.paymentMode}`);
  };

  const handleMarkUnpaid = (feeRecord) => {
    setFeeRecords((prev) =>
      prev.map((f) =>
        f.id === feeRecord.id ? { ...f, status: "Pending", paidDate: "", paymentMode: "" } : f
      )
    );
    notify("Fee marked as Pending");
  };

  // Appointments handlers
  const handleAddAppointment = (aptData) => {
    const newApt = {
      id: `APT-${Date.now().toString().slice(-4)}`,
      ...aptData,
      therapist: settings.administrator || "Dr. Kush Radadiya",
      status: "Scheduled"
    };
    setAppointments((prev) => [newApt, ...prev]);
    notify(`Scheduled ${aptData.therapy} for ${aptData.patientName}`);
  };

  const handleUpdateAppointmentStatus = (id, status) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    notify(`Appointment marked ${status}`);
  };

  // Recovery progress handler
  const handleUpdateRecovery = (patientId) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        const nextMobility = Math.min(100, (p.mobilityPct ?? 70) + 5);
        const nextPain = Math.max(1, (p.painScore ?? 4) - 1);
        const nextSessions = Math.min(p.totalSessions ?? 15, (p.sessionsCompleted ?? 5) + 1);
        return {
          ...p,
          mobilityPct: nextMobility,
          painScore: nextPain,
          sessionsCompleted: nextSessions
        };
      })
    );
    notify("Logged session progress (+5% ROM, -1 Pain)");
  };

  // Save Settings
  const handleSaveSettings = (newSettings) => {
    setSettings(newSettings);
    notify("Clinic settings saved!");
  };

  const menuItems = [
    ["Dashboard", LayoutDashboard],
    ["3D Rehab Lab", Box],
    ["Patients", Users],
    ["Appointments", CalendarClock],
    ["Recovery Tracker", TrendingUp],
    ["Attendance", ClipboardCheck],
    ["Fees", Wallet],
    ["Attendance History", CalendarDays],
    ["Monthly Income", BarChart3],
    ["Settings", Settings]
  ];

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <div className="brand">
          <div className="logo">
            <Activity />
          </div>
          <div>
            <b>
              Physio<span>Care</span>
            </b>
            <small>{settings.clinicName || "Clinic Management"}</small>
          </div>
          <button className="close" onClick={() => setMobile(false)}>
            <X />
          </button>
        </div>

        <div className="menu-title">CLINIC MENU</div>
        {menuItems.map(([name, Icon]) => (
          <button
            className={`nav ${page === name ? "active" : ""}`}
            onClick={() => {
              setPage(name);
              setMobile(false);
            }}
            key={name}
          >
            <Icon />
            <span>{name}</span>
            {name === "Patients" && <em>{patients.length}</em>}
            {name === "Appointments" && (
              <em>{appointments.filter((a) => a.status === "Scheduled").length}</em>
            )}
          </button>
        ))}

        <div className="clinic">
          <Stethoscope />
          <b>Clinic Status</b>
          <p>
            Morning: {settings.morningShiftStart} – {settings.morningShiftEnd}
            <br />
            Evening: {settings.eveningShiftStart} – {settings.eveningShiftEnd}
          </p>
          <span>● Operational</span>
        </div>

        <div className="admin">
          <div>KR</div>
          <span>
            <b>{settings.administrator || "Dr. Kush Radadiya"}</b>
            <small>Chief Physiotherapist</small>
          </span>
        </div>
      </aside>

      {/* Main Container */}
      <main className="main">
        <header>
          <button className="mobile-menu" onClick={() => setMobile(true)}>
            <Menu />
          </button>
          <span className="crumb">
            PhysioCare / <b>{page}</b>
          </span>
          <div className="right">
            <span
              className={`api ${apiOnline ? "on" : ""}`}
              title={apiOnline ? `Connected to ${dbType}` : "Cloud LocalStorage Sync Active"}
            >
              ● {apiOnline ? `API (${dbType})` : "Cloud Ready"}
            </span>
            <button
              className="btn-icon"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              onClick={() => setDarkMode((d) => !d)}
            >
              {darkMode ? <Sun /> : <Moon />}
            </button>
            <button
              className="btn-icon"
              title="Refresh Data"
              onClick={() => {
                refreshAllData();
                notify("Clinic data synced");
              }}
            >
              <RefreshCw />
            </button>
            <button
              className="btn-icon"
              title="Notifications"
              onClick={() => setShowNotifications((s) => !s)}
            >
              <Bell />
              {notifications.length > 0 && <span className="notif-dot" />}
            </button>
            <div className="avatar">KR</div>

            {showNotifications && (
              <div className="notif-popover">
                <div className="card-head" style={{ padding: "12px 16px" }}>
                  <h2>Clinic Alerts</h2>
                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    style={{ border: 0, background: "none", color: "var(--text-muted)" }}
                  >
                    <X style={{ width: 15, height: 15 }} />
                  </button>
                </div>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="notif-item"
                    onClick={n.action}
                    style={{ cursor: "pointer" }}
                  >
                    <b style={{ display: "block", color: "var(--text)" }}>{n.title}</b>
                    <small style={{ color: "var(--text-muted)" }}>{n.detail}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        </header>

        <div className="content">
          <AnimatePresence mode="wait">
            <AnimatedPage pageKey={page}>
              {page === "Dashboard" && (
                <Dashboard
                  patients={patients}
                  dashboardData={dashboardData}
                  go={setPage}
                  onAddPatient={() => setShowAddPatient(true)}
                  settings={settings}
                />
              )}

              {page === "3D Rehab Lab" && <RehabLab3DPage />}

              {page === "Patients" && (
                <Patients
                  patients={filteredPatients}
                  search={search}
                  setSearch={setSearch}
                  shift={shiftFilter}
                  setShift={setShiftFilter}
                  onAdd={() => setShowAddPatient(true)}
                  onEdit={(p) => setEditingPatient(p)}
                  onDelete={(p) => setDeleteConfirmPatient(p)}
                  onExport={() => {
                    exportCSV(
                      "physiocare-patients.csv",
                      ["ID", "Name", "Age", "Gender", "Phone", "Shift", "Plan", "Fee", "Diagnosis", "Status"],
                      patients.map((p) => [p.id, p.name, p.age, p.gender, p.phone, p.shift, p.plan, p.fee, p.diagnosis, p.status])
                    );
                    notify("Exported patients CSV!");
                  }}
                />
              )}

              {page === "Appointments" && (
                <AppointmentsPage
                  patients={patients}
                  appointments={appointments}
                  onAddAppointment={handleAddAppointment}
                  onUpdateStatus={handleUpdateAppointmentStatus}
                />
              )}

              {page === "Recovery Tracker" && (
                <RecoveryTrackerPage
                  patients={patients}
                  onUpdateRecovery={handleUpdateRecovery}
                />
              )}

              {page === "Attendance" && (
                <Attendance
                  patients={patients}
                  attendanceRecords={attendanceRecords}
                  onToggleAttendance={handleToggleAttendance}
                />
              )}

              {page === "Fees" && (
                <Fees
                  patients={patients}
                  feeRecords={feeRecords}
                  onOpenPayment={(f) => setPaymentModalFee(f)}
                  onMarkUnpaid={handleMarkUnpaid}
                  onExport={() => {
                    exportCSV(
                      "physiocare-fees.csv",
                      ["Invoice ID", "Patient", "Month", "Amount", "Mode", "Paid Date", "Status"],
                      feeRecords.map((f) => [f.id, f.patientName || f.patientId, f.month, f.amount, f.paymentMode, f.paidDate, f.status])
                    );
                    notify("Exported fee invoices CSV!");
                  }}
                />
              )}

              {page === "Attendance History" && (
                <History patients={patients} attendanceRecords={attendanceRecords} />
              )}

              {page === "Monthly Income" && (
                <Income feeRecords={feeRecords} />
              )}

              {page === "Settings" && (
                <SettingsPage settings={settings} onSave={handleSaveSettings} />
              )}
            </AnimatedPage>
          </AnimatePresence>
        </div>
      </main>

      {/* Register New Patient Modal */}
      {showAddPatient && (
        <div className="overlay" onClick={() => setShowAddPatient(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2>Register New Patient</h2>
                <p>Add a new patient to the clinic registry</p>
              </div>
              <button onClick={() => setShowAddPatient(false)}>
                <X />
              </button>
            </div>
            <form className="form" onSubmit={handleAddPatient}>
              <label>
                Patient Full Name *
                <input name="name" required placeholder="e.g. Priya Shah" />
              </label>
              <label>
                Age *
                <input name="age" type="number" required min="1" max="120" placeholder="e.g. 32" />
              </label>
              <label>
                Gender
                <select name="gender">
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                </select>
              </label>
              <label>
                Contact Number *
                <input name="phone" required placeholder="+91 98xxx xxxxx" />
              </label>
              <label>
                Clinical Shift *
                <select name="shift">
                  <option>Morning</option>
                  <option>Evening</option>
                </select>
              </label>
              <label>
                Treatment Plan
                <select name="plan">
                  <option>Monthly</option>
                  <option>Per Session</option>
                </select>
              </label>
              <label>
                Fee Amount (₹) *
                <input name="fee" type="number" required min="0" placeholder="e.g. 3000" />
              </label>
              <label>
                Diagnosis / Condition
                <input name="diagnosis" placeholder="e.g. Cervical Spondylosis" />
              </label>
              <div className="actions full">
                <button type="button" className="secondary" onClick={() => setShowAddPatient(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary">
                  <Plus /> Register Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Patient Modal */}
      {editingPatient && (
        <div className="overlay" onClick={() => setEditingPatient(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2>Edit Patient: {editingPatient.name}</h2>
                <p>Update patient information and status</p>
              </div>
              <button onClick={() => setEditingPatient(null)}>
                <X />
              </button>
            </div>
            <form className="form" onSubmit={handleEditPatient}>
              <label>
                Patient Name
                <input name="name" defaultValue={editingPatient.name} required />
              </label>
              <label>
                Age
                <input name="age" type="number" defaultValue={editingPatient.age} required />
              </label>
              <label>
                Gender
                <select name="gender" defaultValue={editingPatient.gender}>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                </select>
              </label>
              <label>
                Phone
                <input name="phone" defaultValue={editingPatient.phone} required />
              </label>
              <label>
                Shift
                <select name="shift" defaultValue={editingPatient.shift}>
                  <option>Morning</option>
                  <option>Evening</option>
                </select>
              </label>
              <label>
                Plan
                <select name="plan" defaultValue={editingPatient.plan}>
                  <option>Monthly</option>
                  <option>Per Session</option>
                </select>
              </label>
              <label>
                Fee Amount (₹)
                <input name="fee" type="number" defaultValue={editingPatient.fee} required />
              </label>
              <label>
                Status
                <select name="status" defaultValue={editingPatient.status}>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
              <label className="full">
                Diagnosis / Treatment Note
                <input name="diagnosis" defaultValue={editingPatient.diagnosis || ""} />
              </label>
              <div className="actions full">
                <button type="button" className="secondary" onClick={() => setEditingPatient(null)}>
                  Cancel
                </button>
                <button type="submit" className="primary">
                  <Check /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Mode Modal */}
      {paymentModalFee && (
        <div className="overlay" onClick={() => setPaymentModalFee(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2>Receive Payment — ₹ {Number(paymentModalFee.amount).toLocaleString()}</h2>
                <p>Select payment method for {paymentModalFee.patientName || paymentModalFee.patientId}</p>
              </div>
              <button onClick={() => setPaymentModalFee(null)}>
                <X />
              </button>
            </div>
            <div className="modal-body" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {["UPI", "Cash", "Card", "Insurance"].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className="secondary"
                  style={{ justifyContent: "center", padding: "14px" }}
                  onClick={() => handleConfirmFeePayment(paymentModalFee, mode)}
                >
                  <CreditCard /> {mode}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmPatient && (
        <div className="overlay" onClick={() => setDeleteConfirmPatient(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2>Confirm Patient Removal</h2>
                <p>Are you sure you want to delete this patient?</p>
              </div>
              <button onClick={() => setDeleteConfirmPatient(null)}>
                <X />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ margin: 0, fontSize: "13px", color: "var(--text-muted)" }}>
                Patient: <strong>{deleteConfirmPatient.name}</strong> (ID: {deleteConfirmPatient.id}) will be removed from the clinic database.
              </p>
              <div className="actions" style={{ marginTop: "24px" }}>
                <button type="button" className="secondary" onClick={() => setDeleteConfirmPatient(null)}>
                  Cancel
                </button>
                <button type="button" className="danger" onClick={handleDeletePatient}>
                  <Trash2 /> Delete Patient
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div className="toast">
          <CheckCircle2 /> {toast}
        </div>
      )}
    </div>
  );
}

// --- SHARED UI HELPERS ---

function Header({ title, sub, action }) {
  return (
    <div className="page-head">
      <div>
        <small>PHYSIOCARE MANAGEMENT</small>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
      {action && <div className="head-actions">{action}</div>}
    </div>
  );
}

function Stat({ icon: Icon, title, value, meta }) {
  return (
    <TiltCard className="stat">
      <div className="stat-top">
        <span>{title}</span>
        <i>
          <Icon />
        </i>
      </div>
      <strong>{value}</strong>
      <small>{meta}</small>
    </TiltCard>
  );
}

function Person({ p }) {
  const initials = p.name
    ? p.name.split(" ").map((x) => x[0]).join("").slice(0, 2)
    : "P";
  return (
    <div className="person">
      <i>{initials}</i>
      <span>
        <b>{p.name}</b>
        <small>
          {p.id} {p.diagnosis ? `• ${p.diagnosis}` : ""}
        </small>
      </span>
    </div>
  );
}

function Table({ heads, children }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {heads.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

// 1. DASHBOARD COMPONENT (with Interactive 3D Rehab Model)
function Dashboard({ patients, dashboardData, go, onAddPatient, settings }) {
  const [heroModel, setHeroModel] = useState("spine");
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const dateFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const maxWeekly = Math.max(...dashboardData.weeklyStats.map((w) => w.count), 1);

  return (
    <>
      <div className="welcome">
        <div>
          <small>{dateFormatted.toUpperCase()}</small>
          <h1>
            {greeting}, {settings.administrator || "Dr. Kush Radadiya"}
          </h1>
          <p>Real-time clinic operations, 3D physiotherapy visualization, and patient analytics.</p>
        </div>
        <div className="head-actions">
          <button className="secondary" onClick={() => go("3D Rehab Lab")}>
            <Box /> Open 3D Lab
          </button>
          <button className="primary" onClick={onAddPatient}>
            <Plus /> Register Patient
          </button>
        </div>
      </div>

      <div className="stats">
        <Stat
          icon={Users}
          title="Total Registered Patients"
          value={dashboardData.totalPatients}
          meta={`${dashboardData.morningPatients} Morning • ${dashboardData.eveningPatients} Evening`}
        />
        <Stat
          icon={ClipboardCheck}
          title="Present Today"
          value={dashboardData.presentToday}
          meta="Active clinic attendance"
        />
        <Stat
          icon={CircleDollarSign}
          title="Monthly Income Collected"
          value={`₹ ${dashboardData.monthlyIncome.toLocaleString()}`}
          meta={getCurrentMonthString()}
        />
        <Stat
          icon={Activity}
          title="Active Sessions"
          value={dashboardData.activeSessions}
          meta="Daily scheduled treatments"
        />
      </div>

      {/* Interactive 3D Clinic Hero Panel */}
      <div className="rehab-3d-panel">
        <div className="rehab-3d-grid">
          <div>
            <span className="pill">
              <Sparkles style={{ width: 12, height: 12, verticalAlign: "middle", marginRight: 5 }} />
              3D Biomechanical Showcase
            </span>
            <h2 style={{ fontSize: 20, margin: "10px 0 6px" }}>Interactive Physiotherapy Models</h2>
            <p style={{ fontSize: 13, color: "var(--text-muted)", margin: 0, lineHeight: 1.55 }}>
              Drag to rotate the 3D Spine, Joint ROM, or Electrotherapy Pulse models. Switch views below to demonstrate treatment plans to patients.
            </p>
            <div className="rehab-tabs">
              {[
                ["spine", "Spine Alignment"],
                ["joint", "Knee / Joint ROM"],
                ["pulse", "Electrotherapy Pulse"]
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setHeroModel(id)}
                  className={heroModel === id ? "primary btn-sm" : "secondary btn-sm"}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div style={{ borderRadius: 12, background: "var(--surface-2)", border: "1px solid var(--border)", overflow: "hidden" }}>
            <RehabAnatomy3D model={heroModel} height="240px" />
          </div>
        </div>
      </div>

      <div className="two">
        <TiltCard className="card">
          <div className="card-head">
            <div>
              <h2>Weekly Attendance Overview</h2>
              <p>Daily present patient volume</p>
            </div>
            <select>
              <option>Current Week</option>
            </select>
          </div>
          <div className="bars">
            {dashboardData.weeklyStats.map((item, idx) => {
              const heightPct = Math.min(100, Math.max(14, (item.count / maxWeekly) * 90));
              return (
                <div className="bar-wrap" key={idx}>
                  <div className="bar" style={{ height: `${heightPct}%` }} title={`${item.count} patients`} />
                  <small>{item.day}</small>
                </div>
              );
            })}
          </div>
        </TiltCard>

        <TiltCard className="card">
          <div className="card-head">
            <div>
              <h2>Clinic Shift Schedule</h2>
              <p>Morning &amp; evening treatment hours</p>
            </div>
          </div>
          <div className="schedule">
            <i><Sun /></i>
            <span>
              <b>Morning Shift</b>
              <small>{dashboardData.morningPatients} patients scheduled</small>
            </span>
            <time>{settings.morningShiftStart}</time>
          </div>
          <div className="schedule">
            <i><Sun /></i>
            <span>
              <b>Mid-Day Electrotherapy &amp; Rehab</b>
              <small>Specialized therapy</small>
            </span>
            <time>11:00 AM</time>
          </div>
          <div className="schedule">
            <i><Moon /></i>
            <span>
              <b>Evening Shift</b>
              <small>{dashboardData.eveningPatients} patients scheduled</small>
            </span>
            <time>{settings.eveningShiftStart}</time>
          </div>
          <div className="schedule">
            <i><Moon /></i>
            <span>
              <b>Post-Op &amp; Sports Rehab</b>
              <small>Focused sessions</small>
            </span>
            <time>07:30 PM</time>
          </div>
        </TiltCard>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2>Active Patient Registry</h2>
            <p>Latest registered clinic patients</p>
          </div>
          <button className="secondary btn-sm" onClick={() => go("Patients")}>
            View All Patients ({patients.length}) →
          </button>
        </div>
        <Table heads={["PATIENT", "CONTACT", "SHIFT", "TREATMENT PLAN", "FEE", "STATUS"]}>
          {patients.slice(0, 5).map((p) => (
            <tr key={p.id}>
              <td><Person p={p} /></td>
              <td>{p.phone}</td>
              <td><span className={`pill ${p.shift === "Evening" ? "evening" : ""}`}>{p.shift}</span></td>
              <td>{p.plan}</td>
              <td><b>₹ {Number(p.fee).toLocaleString()}</b></td>
              <td><span className="present">● {p.status || "Active"}</span></td>
            </tr>
          ))}
        </Table>
      </div>
    </>
  );
}

// 2. PATIENTS COMPONENT
function Patients({ patients, search, setSearch, shift, setShift, onAdd, onEdit, onDelete, onExport }) {
  return (
    <>
      <Header
        title="Patients Registry"
        sub="Manage patient profiles, diagnostic notes, shifts and treatment fees."
        action={
          <>
            <button className="secondary" onClick={onExport}>
              <Download /> Export CSV
            </button>
            <button className="primary" onClick={onAdd}>
              <Plus /> Register Patient
            </button>
          </>
        }
      />

      <div className="toolbar">
        <div className="search">
          <Search />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, phone, diagnosis..."
          />
        </div>
        <div className="tabs">
          {["All", "Morning", "Evening"].map((x) => (
            <button className={shift === x ? "selected" : ""} onClick={() => setShift(x)} key={x}>
              {x}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <Table heads={["PATIENT", "PHONE", "SHIFT", "PLAN", "FEE (₹)", "STATUS", "ACTIONS"]}>
          {patients.length === 0 ? (
            <tr>
              <td colSpan={7} style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
                No patients found matching the criteria.
              </td>
            </tr>
          ) : (
            patients.map((p) => (
              <tr key={p.id}>
                <td><Person p={p} /></td>
                <td>{p.phone}</td>
                <td><span className={`pill ${p.shift === "Evening" ? "evening" : ""}`}>{p.shift}</span></td>
                <td>{p.plan}</td>
                <td><b>₹ {Number(p.fee).toLocaleString()}</b></td>
                <td>
                  <span className={p.status === "Active" ? "present" : "absent"}>
                    ● {p.status || "Active"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button className="btn-icon" title="Edit Patient" onClick={() => onEdit(p)}>
                      <Edit2 />
                    </button>
                    <button className="btn-icon delete" title="Delete Patient" onClick={() => onDelete(p)}>
                      <Trash2 />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </Table>
      </div>
    </>
  );
}

// 3. ATTENDANCE COMPONENT
function Attendance({ patients, attendanceRecords, onToggleAttendance }) {
  const [shift, setShift] = useState("Morning");
  const [date, setDate] = useState(getTodayString());

  const activePatients = patients.filter((p) => p.shift === shift && p.status === "Active");
  const attendanceMap = useMemo(() => {
    const map = {};
    attendanceRecords.forEach((a) => {
      if (a.date === date) map[a.patientId] = a;
    });
    return map;
  }, [attendanceRecords, date]);

  const presentCount = activePatients.filter((p) => attendanceMap[p.id]?.status === "Present").length;

  return (
    <>
      <Header
        title="Daily Attendance"
        sub="Record and monitor patient check-ins by clinic shift."
      />

      <div className="attendance-top">
        <div className="tabs">
          {["Morning", "Evening"].map((x) => (
            <button className={shift === x ? "selected" : ""} onClick={() => setShift(x)} key={x}>
              {x} Shift
            </button>
          ))}
        </div>

        <div className="filter-group">
          <label className="date-picker">
            <Clock3 style={{ width: "15px", height: "15px", color: "var(--accent-bright)" }} />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>
            Total: {activePatients.length} ({presentCount} Present • {activePatients.length - presentCount} Absent)
          </span>
        </div>
      </div>

      <div className="card">
        <Table heads={["PATIENT", "ID", "SHIFT", "CHECK-IN TIME", "STATUS", "ACTION"]}>
          {activePatients.map((p) => {
            const record = attendanceMap[p.id];
            const status = record ? record.status : "Pending";
            const isPresent = status === "Present";
            return (
              <tr key={p.id}>
                <td><Person p={p} /></td>
                <td>{p.id}</td>
                <td><span className={`pill ${p.shift === "Evening" ? "evening" : ""}`}>{p.shift}</span></td>
                <td><strong>{record ? record.checkIn : "—"}</strong></td>
                <td><span className={isPresent ? "present" : "absent"}>● {status}</span></td>
                <td>
                  <button
                    className={isPresent ? "danger btn-sm" : "primary btn-sm"}
                    onClick={() => onToggleAttendance(p, date, status)}
                  >
                    {isPresent ? "Mark Absent" : "Mark Present"}
                  </button>
                </td>
              </tr>
            );
          })}
        </Table>
        <div className="note">
          <CheckCircle2 /> Attendance records are synced in real-time with clinic storage.
        </div>
      </div>
    </>
  );
}

// 4. FEES COMPONENT
function Fees({ patients, feeRecords, onOpenPayment, onMarkUnpaid, onExport }) {
  const currentMonth = getCurrentMonthString();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  const monthFees = useMemo(
    () => feeRecords.filter((f) => f.month === selectedMonth || !f.month),
    [feeRecords, selectedMonth]
  );

  const totalCollected = monthFees.filter((f) => f.status === "Paid").reduce((sum, f) => sum + Number(f.amount || 0), 0);
  const totalPending = monthFees.filter((f) => f.status !== "Paid").reduce((sum, f) => sum + Number(f.amount || 0), 0);
  const totalBilled = totalCollected + totalPending;
  const collectionRate = totalBilled > 0 ? ((totalCollected / totalBilled) * 100).toFixed(1) : "0.0";

  return (
    <>
      <Header
        title="Fee Management"
        sub="Track patient treatment fees, payment methods, and print invoices."
        action={
          <>
            <button className="secondary" onClick={onExport}>
              <Download /> Export CSV
            </button>
            <button className="secondary" onClick={() => window.print()}>
              <Printer /> Print
            </button>
          </>
        }
      />

      <div className="stats three">
        <Stat icon={CircleDollarSign} title="Collected Revenue" value={`₹ ${totalCollected.toLocaleString()}`} meta={`For ${selectedMonth}`} />
        <Stat icon={Clock3} title="Pending Dues" value={`₹ ${totalPending.toLocaleString()}`} meta={`${monthFees.filter((f) => f.status !== "Paid").length} unpaid accounts`} />
        <Stat icon={BarChart3} title="Collection Rate" value={`${collectionRate}%`} meta={`Total billed: ₹ ${totalBilled.toLocaleString()}`} />
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2>Patient Fee Invoices</h2>
            <p>Billing status for {selectedMonth}</p>
          </div>
          <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
            <option value={currentMonth}>{currentMonth}</option>
          </select>
        </div>

        <Table heads={["PATIENT", "TREATMENT PLAN", "AMOUNT (₹)", "MODE", "PAID DATE", "STATUS", "ACTION"]}>
          {monthFees.map((f) => {
            const patient = patients.find((p) => p.id === f.patientId) || {
              name: f.patientName || f.patientId,
              id: f.patientId,
              plan: f.plan || "Monthly"
            };
            const isPaid = f.status === "Paid";
            return (
              <tr key={f.id}>
                <td><Person p={patient} /></td>
                <td>{patient.plan || "Monthly"}</td>
                <td><b>₹ {Number(f.amount).toLocaleString()}</b></td>
                <td>
                  {isPaid ? (
                    <span className="pill">
                      <CreditCard style={{ width: 12, height: 12, verticalAlign: "middle", marginRight: 4 }} />
                      {f.paymentMode || "UPI"}
                    </span>
                  ) : "—"}
                </td>
                <td>{isPaid ? f.paidDate || "Recorded" : "—"}</td>
                <td>
                  <span className={isPaid ? "badge-paid" : "badge-pending"}>
                    ● {f.status}
                  </span>
                </td>
                <td>
                  {isPaid ? (
                    <button className="secondary btn-sm" onClick={() => onMarkUnpaid(f)}>
                      Mark Unpaid
                    </button>
                  ) : (
                    <button className="success-btn btn-sm" onClick={() => onOpenPayment(f)}>
                      Receive Payment
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </Table>
      </div>
    </>
  );
}

// 5. ATTENDANCE HISTORY COMPONENT
function History({ patients, attendanceRecords }) {
  const [search, setSearch] = useState("");
  const enrichedLogs = useMemo(() => {
    return attendanceRecords.map((att) => ({
      ...att,
      patient: patients.find((p) => p.id === att.patientId) || {
        name: att.patientId,
        id: att.patientId,
        shift: att.shift
      }
    }));
  }, [attendanceRecords, patients]);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return enrichedLogs;
    return enrichedLogs.filter(
      (log) =>
        log.patient.name.toLowerCase().includes(q) ||
        log.patientId.toLowerCase().includes(q) ||
        log.date.includes(q)
    );
  }, [enrichedLogs, search]);

  const totalLogs = attendanceRecords.length;
  const presentLogs = attendanceRecords.filter((a) => a.status === "Present").length;
  const overallRate = totalLogs > 0 ? ((presentLogs / totalLogs) * 100).toFixed(1) : "0.0";

  return (
    <>
      <Header title="Attendance History" sub="Comprehensive historical attendance records across all clinic sessions." />
      <div className="history">
        <div>
          <span>Overall Attendance Rate</span>
          <b>{overallRate}%</b>
          <small>{presentLogs} present out of {totalLogs} logged entries</small>
        </div>
        <div>
          <span>Total Sessions Logged</span>
          <b>{totalLogs}</b>
          <small>Across all registered clinic patients</small>
        </div>
        <div>
          <span>Registered Patients</span>
          <b>{patients.length}</b>
          <small>Active physical therapy cases</small>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2>Historical Records</h2>
            <p>Date-wise patient check-in log</p>
          </div>
          <div className="search" style={{ height: "36px", width: "260px" }}>
            <Search />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient, ID, date..." />
          </div>
        </div>
        <Table heads={["DATE", "PATIENT", "SHIFT", "CHECK-IN", "STATUS"]}>
          {filteredLogs.map((log) => (
            <tr key={log.id}>
              <td><strong>{log.date}</strong></td>
              <td><Person p={log.patient} /></td>
              <td><span className={`pill ${log.shift === "Evening" ? "evening" : ""}`}>{log.shift}</span></td>
              <td>{log.checkIn || "—"}</td>
              <td><span className={log.status === "Present" ? "present" : "absent"}>● {log.status}</span></td>
            </tr>
          ))}
        </Table>
      </div>
    </>
  );
}

// 6. MONTHLY INCOME COMPONENT
function Income({ feeRecords }) {
  const currentMonth = getCurrentMonthString();
  const collected = feeRecords.filter((f) => f.status === "Paid").reduce((s, f) => s + Number(f.amount || 0), 0);
  const pending = feeRecords.filter((f) => f.status !== "Paid").reduce((s, f) => s + Number(f.amount || 0), 0);
  const totalBilled = collected + pending;
  const collectionRate = totalBilled > 0 ? Math.round((collected / totalBilled) * 100) : 0;

  const monthlyPlanIncome = feeRecords.filter((f) => f.status === "Paid" && f.plan === "Monthly").reduce((s, f) => s + Number(f.amount || 0), 0);
  const perSessionIncome = feeRecords.filter((f) => f.status === "Paid" && f.plan !== "Monthly").reduce((s, f) => s + Number(f.amount || 0), 0);

  const monthlyPlanPct = totalBilled > 0 ? Math.round((monthlyPlanIncome / totalBilled) * 100) : 0;
  const perSessionPct = totalBilled > 0 ? Math.round((perSessionIncome / totalBilled) * 100) : 0;

  return (
    <>
      <Header title="Monthly Revenue & Billing" sub="Track hospital revenue, payment collections, and financial breakdown." />

      <div className="income-banner">
        <div>
          <span>Total Clinic Revenue — {currentMonth}</span>
          <b>₹ {collected.toLocaleString()}</b>
          <small>Current Month Collection Status</small>
        </div>
        <div className="income-meta">
          <div>
            <span>Pending Receivables</span>
            <strong>₹ {pending.toLocaleString()}</strong>
          </div>
          <div>
            <span>Collection Rate</span>
            <strong>{collectionRate}%</strong>
          </div>
        </div>
      </div>

      <div className="two-equal">
        <TiltCard className="card">
          <div className="card-head">
            <div>
              <h2>Revenue by Service</h2>
              <p>Breakdown across patient treatment packages</p>
            </div>
          </div>
          <Break name="Monthly Therapy Packages" value={`₹ ${monthlyPlanIncome.toLocaleString()}`} pct={`${monthlyPlanPct}%`} />
          <Break name="Per Session Appointments" value={`₹ ${perSessionIncome.toLocaleString()}`} pct={`${perSessionPct}%`} />
          <Break name="Pending Dues" value={`₹ ${pending.toLocaleString()}`} pct={`${Math.max(0, 100 - monthlyPlanPct - perSessionPct)}%`} />
        </TiltCard>

        <TiltCard className="card">
          <div className="card-head">
            <div>
              <h2>Financial Health</h2>
              <p>Key clinic billing metrics</p>
            </div>
          </div>
          <div style={{ padding: "20px 22px", fontSize: 13 }}>
            <p style={{ margin: "0 0 10px" }}><strong>Total Billed:</strong> ₹ {totalBilled.toLocaleString()}</p>
            <p style={{ margin: "0 0 10px" }}><strong>Collected to Date:</strong> ₹ {collected.toLocaleString()}</p>
            <p style={{ margin: "0 0 10px" }}><strong>Outstanding Invoices:</strong> ₹ {pending.toLocaleString()}</p>
            <div style={{ marginTop: 16, background: "var(--accent-soft)", padding: 12, borderRadius: 8, border: "1px solid var(--border)" }}>
              <span style={{ fontSize: 11, color: "var(--accent-bright)", fontWeight: 700 }}>
                ✓ Operational Efficiency: {collectionRate >= 70 ? "Optimal" : "Healthy Collection"}
              </span>
            </div>
          </div>
        </TiltCard>
      </div>
    </>
  );
}

function Break({ name, value, pct }) {
  return (
    <div className="break">
      <div>
        <span>{name}</span>
        <b>{value}</b>
      </div>
      <div>
        <i style={{ width: pct }} />
      </div>
      <small>{pct}</small>
    </div>
  );
}

// 7. SETTINGS PAGE COMPONENT
function SettingsPage({ settings, onSave }) {
  const [formState, setFormState] = useState(settings);
  useEffect(() => setFormState(settings), [settings]);

  return (
    <>
      <Header title="Clinic Configuration & Settings" sub="Manage facility profile, doctor in-charge, and shift schedules." />
      <div className="card settings">
        <div className="card-head">
          <div>
            <h2>Facility Profile</h2>
            <p>Update hospital contact details and administration</p>
          </div>
        </div>
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            onSave(formState);
          }}
        >
          <label>
            Hospital / Clinic Name
            <input value={formState.clinicName || ""} onChange={(e) => setFormState({ ...formState, clinicName: e.target.value })} required />
          </label>
          <label>
            Chief Doctor / Administrator
            <input value={formState.administrator || ""} onChange={(e) => setFormState({ ...formState, administrator: e.target.value })} required />
          </label>
          <label>
            Contact Phone
            <input value={formState.phone || ""} onChange={(e) => setFormState({ ...formState, phone: e.target.value })} required />
          </label>
          <label>
            Official Email
            <input type="email" value={formState.email || ""} onChange={(e) => setFormState({ ...formState, email: e.target.value })} required />
          </label>
          <label className="full">
            Hospital Address
            <textarea value={formState.address || ""} onChange={(e) => setFormState({ ...formState, address: e.target.value })} rows={2} />
          </label>
          <label>
            Morning Shift Start
            <input value={formState.morningShiftStart || "08:00 AM"} onChange={(e) => setFormState({ ...formState, morningShiftStart: e.target.value })} />
          </label>
          <label>
            Morning Shift End
            <input value={formState.morningShiftEnd || "01:00 PM"} onChange={(e) => setFormState({ ...formState, morningShiftEnd: e.target.value })} />
          </label>
          <label>
            Evening Shift Start
            <input value={formState.eveningShiftStart || "05:00 PM"} onChange={(e) => setFormState({ ...formState, eveningShiftStart: e.target.value })} />
          </label>
          <label>
            Evening Shift End
            <input value={formState.eveningShiftEnd || "09:00 PM"} onChange={(e) => setFormState({ ...formState, eveningShiftEnd: e.target.value })} />
          </label>
          <div className="full actions">
            <button type="submit" className="primary">
              <Check /> Save Clinic Configuration
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(<App />);
}
