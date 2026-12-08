export const getTodayString = () => new Date().toISOString().slice(0, 10);
export const getCurrentMonthString = () =>
  new Date().toLocaleString("en-US", { month: "long", year: "numeric" });

export const initialDefaultSettings = {
  clinicName: "PhysioCare Physiotherapy & Rehab Clinic",
  administrator: "Dr. Kush Radadiya",
  phone: "+91 93130 25336",
  email: "admin@physiocare.clinic",
  address: "Ahmedabad, Gujarat, India",
  morningShiftStart: "08:00 AM",
  morningShiftEnd: "01:00 PM",
  eveningShiftStart: "05:00 PM",
  eveningShiftEnd: "09:00 PM"
};

const STORAGE_KEY = "physiocare_clinic_state_v2";

export function createSeedState() {
  const today = getTodayString();
  const month = getCurrentMonthString();

  const patients = [
    {
      id: "P-1001",
      name: "Aarav Patel",
      age: 34,
      gender: "Male",
      phone: "+91 98250 11234",
      shift: "Morning",
      plan: "Monthly",
      fee: 3500,
      status: "Active",
      diagnosis: "Lumbar Disc Bulge (L4-L5)",
      painScore: 3,
      mobilityPct: 82,
      sessionsCompleted: 14,
      totalSessions: 20,
      joined: today
    },
    {
      id: "P-1002",
      name: "Priya Shah",
      age: 29,
      gender: "Female",
      phone: "+91 98791 44512",
      shift: "Morning",
      plan: "Monthly",
      fee: 3000,
      status: "Active",
      diagnosis: "Cervical Spondylosis",
      painScore: 4,
      mobilityPct: 74,
      sessionsCompleted: 10,
      totalSessions: 16,
      joined: today
    },
    {
      id: "P-1003",
      name: "Rohan Desai",
      age: 42,
      gender: "Male",
      phone: "+91 97240 88901",
      shift: "Evening",
      plan: "Per Session",
      fee: 600,
      status: "Active",
      diagnosis: "ACL Post-Op Knee Rehab",
      painScore: 2,
      mobilityPct: 88,
      sessionsCompleted: 18,
      totalSessions: 20,
      joined: today
    },
    {
      id: "P-1004",
      name: "Meera Joshi",
      age: 55,
      gender: "Female",
      phone: "+91 99099 23145",
      shift: "Evening",
      plan: "Monthly",
      fee: 4000,
      status: "Active",
      diagnosis: "Frozen Shoulder (Adhesive Capsulitis)",
      painScore: 5,
      mobilityPct: 65,
      sessionsCompleted: 7,
      totalSessions: 15,
      joined: today
    },
    {
      id: "P-1005",
      name: "Vikram Mehta",
      age: 38,
      gender: "Male",
      phone: "+91 98980 65432",
      shift: "Morning",
      plan: "Monthly",
      fee: 3200,
      status: "Active",
      diagnosis: "Sciatica & Piriformis Syndrome",
      painScore: 3,
      mobilityPct: 79,
      sessionsCompleted: 11,
      totalSessions: 15,
      joined: today
    }
  ];

  const attendanceRecords = [
    { id: "ATT-1", patientId: "P-1001", date: today, status: "Present", shift: "Morning", checkIn: "08:30 AM" },
    { id: "ATT-2", patientId: "P-1002", date: today, status: "Present", shift: "Morning", checkIn: "09:15 AM" },
    { id: "ATT-3", patientId: "P-1003", date: today, status: "Present", shift: "Evening", checkIn: "05:30 PM" },
    { id: "ATT-4", patientId: "P-1005", date: today, status: "Absent", shift: "Morning", checkIn: "—" }
  ];

  const feeRecords = [
    { id: "FEE-101", patientId: "P-1001", patientName: "Aarav Patel", plan: "Monthly", month, amount: 3500, status: "Paid", paymentMode: "UPI", paidDate: today },
    { id: "FEE-102", patientId: "P-1002", patientName: "Priya Shah", plan: "Monthly", month, amount: 3000, status: "Paid", paymentMode: "Card", paidDate: today },
    { id: "FEE-103", patientId: "P-1003", patientName: "Rohan Desai", plan: "Per Session", month, amount: 600, status: "Pending", paymentMode: "", paidDate: "" },
    { id: "FEE-104", patientId: "P-1004", patientName: "Meera Joshi", plan: "Monthly", month, amount: 4000, status: "Pending", paymentMode: "", paidDate: "" },
    { id: "FEE-105", patientId: "P-1005", patientName: "Vikram Mehta", plan: "Monthly", month, amount: 3200, status: "Paid", paymentMode: "Cash", paidDate: today }
  ];

  const appointments = [
    { id: "APT-1", patientId: "P-1001", patientName: "Aarav Patel", date: today, time: "08:30 AM", therapy: "Spinal Decompression & IFT", therapist: "Dr. Kush Radadiya", status: "Completed" },
    { id: "APT-2", patientId: "P-1002", patientName: "Priya Shah", date: today, time: "10:00 AM", therapy: "Cervical Traction & TENS", therapist: "Dr. Kush Radadiya", status: "Scheduled" },
    { id: "APT-3", patientId: "P-1003", patientName: "Rohan Desai", date: today, time: "05:30 PM", therapy: "ACL Strengthening & ROM", therapist: "Dr. Kush Radadiya", status: "Scheduled" },
    { id: "APT-4", patientId: "P-1004", patientName: "Meera Joshi", date: today, time: "06:45 PM", therapy: "Shoulder Mobilization", therapist: "Dr. Kush Radadiya", status: "Scheduled" }
  ];

  return {
    patients,
    attendanceRecords,
    feeRecords,
    appointments,
    settings: initialDefaultSettings
  };
}

export function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return createSeedState();
  }
}

export function saveLocalState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function exportCSV(filename, headers, rows) {
  const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
