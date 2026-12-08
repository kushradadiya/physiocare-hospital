import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  getDocs,
  getDoc,
  addDoc,
  setDoc,
  doc,
  deleteDoc,
  query,
  where,
  limit
} from "firebase/firestore";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, "data", "db.json");

const defaultFirebaseConfig = {
  apiKey: "AIzaSyD--8BoU0OqEJMrAcd7Xyh0xhRCi3HTs",
  authDomain: "physiocare-management-system.firebaseapp.com",
  projectId: "physiocare-management-system",
  storageBucket: "physiocare-management-system.firebasestorage.app",
  messagingSenderId: "514087950587",
  appId: "1:514087950587:web:31ce0673843aefb270385e",
  measurementId: "G-3TRHGE50NK"
};

let loadedConfig = { ...defaultFirebaseConfig };

export function getLoadedFirebaseConfig() {
  return loadedConfig;
}

export function resolveFirebaseConfig() {
  const rootConfigPath = path.join(__dirname, "..", "firebase.config.json");
  const serverConfigPath = path.join(__dirname, "firebase.config.json");

  for (const configPath of [rootConfigPath, serverConfigPath]) {
    if (fs.existsSync(configPath)) {
      try {
        const raw = fs.readFileSync(configPath, "utf-8");
        const parsed = JSON.parse(raw);
        if (parsed.projectId) {
          loadedConfig = { ...defaultFirebaseConfig, ...parsed };
          return loadedConfig;
        }
      } catch (err) {
        console.warn(`[Config] Could not parse config at ${configPath}:`, err.message);
      }
    }
  }

  if (process.env.FIREBASE_PROJECT_ID) {
    loadedConfig = {
      apiKey: process.env.FIREBASE_API_KEY || "",
      authDomain: process.env.FIREBASE_AUTH_DOMAIN || `${process.env.FIREBASE_PROJECT_ID}.firebaseapp.com`,
      projectId: process.env.FIREBASE_PROJECT_ID,
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET || `${process.env.FIREBASE_PROJECT_ID}.firebasestorage.app`,
      messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "",
      appId: process.env.FIREBASE_APP_ID || "",
      measurementId: process.env.FIREBASE_MEASUREMENT_ID || ""
    };
    return loadedConfig;
  }

  return loadedConfig;
}

let firestoreActive = false;
let db = null;
let patientsCol = null;
let attendanceCol = null;
let feesCol = null;
let settingsCol = null;

// Initial seed data for fallback / initial setup
const getTodayString = () => new Date().toISOString().slice(0, 10);
const getCurrentMonthString = () =>
  new Date().toLocaleString("en-US", { month: "long", year: "numeric" });

const defaultPatients = [
  {
    id: "P-1001",
    name: "Riya Patel",
    age: 29,
    gender: "Female",
    phone: "+91 98765 43210",
    shift: "Morning",
    plan: "Monthly",
    fee: 1800,
    status: "Active",
    diagnosis: "Cervical Spondylosis",
    joined: "2026-08-01"
  },
  {
    id: "P-1002",
    name: "Harsh Shah",
    age: 41,
    gender: "Male",
    phone: "+91 98250 11452",
    shift: "Evening",
    plan: "Monthly",
    fee: 2200,
    status: "Active",
    diagnosis: "Lumbar Disc Herniation",
    joined: "2026-08-05"
  },
  {
    id: "P-1003",
    name: "Meera Joshi",
    age: 35,
    gender: "Female",
    phone: "+91 98980 67214",
    shift: "Morning",
    plan: "Monthly",
    fee: 2000,
    status: "Active",
    diagnosis: "Frozen Shoulder",
    joined: "2026-08-10"
  },
  {
    id: "P-1004",
    name: "Kunal Desai",
    age: 52,
    gender: "Male",
    phone: "+91 97245 82910",
    shift: "Evening",
    plan: "Per Session",
    fee: 500,
    status: "Active",
    diagnosis: "Knee Osteoarthritis",
    joined: "2026-08-12"
  },
  {
    id: "P-1005",
    name: "Anjali Sharma",
    age: 26,
    gender: "Female",
    phone: "+91 99123 45678",
    shift: "Morning",
    plan: "Monthly",
    fee: 1800,
    status: "Active",
    diagnosis: "Post-ACL Rehab",
    joined: "2026-09-01"
  },
  {
    id: "P-1006",
    name: "Vikram Mehta",
    age: 48,
    gender: "Male",
    phone: "+91 98331 99882",
    shift: "Evening",
    plan: "Per Session",
    fee: 600,
    status: "Active",
    diagnosis: "Sciatica",
    joined: "2026-09-15"
  }
];

const defaultAttendance = [
  {
    id: "ATT-1",
    patientId: "P-1001",
    date: getTodayString(),
    status: "Present",
    shift: "Morning",
    checkIn: "08:42 AM",
    updatedAt: new Date().toISOString()
  },
  {
    id: "ATT-2",
    patientId: "P-1003",
    date: getTodayString(),
    status: "Present",
    shift: "Morning",
    checkIn: "09:15 AM",
    updatedAt: new Date().toISOString()
  },
  {
    id: "ATT-3",
    patientId: "P-1005",
    date: getTodayString(),
    status: "Present",
    shift: "Morning",
    checkIn: "09:30 AM",
    updatedAt: new Date().toISOString()
  },
  {
    id: "ATT-4",
    patientId: "P-1002",
    date: getTodayString(),
    status: "Present",
    shift: "Evening",
    checkIn: "05:15 PM",
    updatedAt: new Date().toISOString()
  },
  {
    id: "ATT-5",
    patientId: "P-1004",
    date: getTodayString(),
    status: "Absent",
    shift: "Evening",
    checkIn: "—",
    updatedAt: new Date().toISOString()
  }
];

const currentMonth = getCurrentMonthString();
const defaultFees = [
  {
    id: "FEE-1",
    patientId: "P-1001",
    month: currentMonth,
    amount: 1800,
    status: "Paid",
    paidDate: getTodayString(),
    paymentMode: "UPI"
  },
  {
    id: "FEE-2",
    patientId: "P-1002",
    month: currentMonth,
    amount: 2200,
    status: "Paid",
    paidDate: getTodayString(),
    paymentMode: "Cash"
  },
  {
    id: "FEE-3",
    patientId: "P-1003",
    month: currentMonth,
    amount: 2000,
    status: "Pending",
    paidDate: "",
    paymentMode: ""
  },
  {
    id: "FEE-4",
    patientId: "P-1004",
    month: currentMonth,
    amount: 500,
    status: "Paid",
    paidDate: getTodayString(),
    paymentMode: "Card"
  },
  {
    id: "FEE-5",
    patientId: "P-1005",
    month: currentMonth,
    amount: 1800,
    status: "Paid",
    paidDate: getTodayString(),
    paymentMode: "UPI"
  },
  {
    id: "FEE-6",
    patientId: "P-1006",
    month: currentMonth,
    amount: 600,
    status: "Pending",
    paidDate: "",
    paymentMode: ""
  }
];

const defaultSettings = {
  clinicName: "PhysioCare Physiotherapy & Rehab Clinic",
  administrator: "Dr. Kush Radadiya",
  phone: "+91 98765 43210",
  email: "admin@physiocare.clinic",
  address: "Ahmedabad, Gujarat, India",
  morningShiftStart: "08:00 AM",
  morningShiftEnd: "01:00 PM",
  eveningShiftStart: "05:00 PM",
  eveningShiftEnd: "09:00 PM",
  currency: "INR (₹)"
};

// In-memory cache synced with local persistent file
let localStore = {
  patients: [...defaultPatients],
  attendance: [...defaultAttendance],
  fees: [...defaultFees],
  settings: { ...defaultSettings }
};

function loadLocalStore() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf-8");
      const data = JSON.parse(raw);
      localStore = {
        patients: Array.isArray(data.patients) ? data.patients : defaultPatients,
        attendance: Array.isArray(data.attendance) ? data.attendance : defaultAttendance,
        fees: Array.isArray(data.fees) ? data.fees : defaultFees,
        settings: data.settings ? { ...defaultSettings, ...data.settings } : defaultSettings
      };
    } else {
      saveLocalStore();
    }
  } catch (err) {
    console.error("[Database] Error loading db.json, using defaults:", err.message);
    saveLocalStore();
  }
}

function saveLocalStore() {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(localStore, null, 2), "utf-8");
  } catch (err) {
    console.error("[Database] Error writing to db.json:", err.message);
  }
}

// Initialize database
export async function initDatabase() {
  loadLocalStore();
  const config = resolveFirebaseConfig();

  const isPlaceholder =
    !config.apiKey ||
    config.apiKey.includes("PASTE_YOUR") ||
    config.apiKey.includes("YOUR_") ||
    !config.appId ||
    config.appId.includes("PASTE_YOUR") ||
    config.appId.includes("YOUR_");

  if (isPlaceholder) {
    firestoreActive = false;
    console.warn(
      `[Database] Note: Firebase config contains placeholder values (Project: '${config.projectId}').\n` +
      `👉 To connect directly to Firebase, fill in 'firebase.config.json' with your Web App keys from Firebase Console.`
    );
    return {
      firestoreActive: false,
      type: "Local Persistent Database (Firebase Fallback)"
    };
  }

  try {
    const firebaseApp = initializeApp(config);
    db = getFirestore(firebaseApp);
    patientsCol = collection(db, "patients");
    attendanceCol = collection(db, "attendance");
    feesCol = collection(db, "fees");
    settingsCol = collection(db, "settings");

    // Probe Firestore to verify access and rules permissions
    const probeQuery = query(patientsCol, limit(1));
    const probeSnap = await getDocs(probeQuery);
    firestoreActive = true;
    console.log(`[Database] Connected successfully to Firebase Cloud Firestore (Project: ${config.projectId}).`);

    // If Firestore 'patients' collection is currently empty, auto-sync existing local data
    if (probeSnap.empty && localStore.patients.length > 0) {
      console.log(`[Database] Firestore is currently empty. Auto-syncing ${localStore.patients.length} local patients to Firebase...`);
      await syncLocalToFirestore();
      console.log("[Database] Local data auto-synced to Firebase Firestore successfully.");
    }
  } catch (err) {
    firestoreActive = false;
    if (err.message && (err.message.includes("permission") || err.message.includes("insufficient"))) {
      console.warn(
        `[Database] Firebase Permission Denied: Cloud Firestore Security Rules rejected access.\n` +
        `👉 Go to Firebase Console -> Firestore Database -> Rules:\n` +
        `   Set: allow read, write: if true;\n` +
        `   Then click 'Publish'. Falling back to Local Persistent Database in the meantime.`
      );
    } else {
      console.warn(
        `[Database] Firebase Firestore unavailable (${err.message}). Seamlessly activated Local Persistent Database.`
      );
    }
  }

  return {
    firestoreActive,
    type: firestoreActive ? "Firebase Firestore" : "Local Persistent Database (Firebase Fallback)"
  };
}

export async function syncLocalToFirestore() {
  if (!firestoreActive || !db) {
    throw new Error("Firestore is not active or connected.");
  }

  let patientCount = 0;
  for (const patient of localStore.patients) {
    await setDoc(doc(db, "patients", patient.id), patient, { merge: true });
    patientCount++;
  }

  let feeCount = 0;
  for (const fee of localStore.fees) {
    await setDoc(doc(db, "fees", fee.id), fee, { merge: true });
    feeCount++;
  }

  let attendanceCount = 0;
  for (const att of localStore.attendance) {
    await setDoc(doc(db, "attendance", att.id), att, { merge: true });
    attendanceCount++;
  }

  if (localStore.settings) {
    await setDoc(doc(db, "settings", "clinic_profile"), localStore.settings, { merge: true });
  }

  return {
    patients: patientCount,
    fees: feeCount,
    attendance: attendanceCount,
    settings: !!localStore.settings
  };
}

export function isFirestoreActive() {
  return firestoreActive;
}

export function getDatabaseType() {
  return firestoreActive ? "Firebase Firestore" : "Local Persistent Database (Firebase Fallback)";
}

// --- PATIENTS REPOSITORY ---
export async function getPatients(filter) {
  if (firestoreActive) {
    try {
      const snap = await getDocs(patientsCol);
      let list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (filter) list = list.filter(filter);
      return list;
    } catch (e) {
      console.warn("[Firestore Failover] Falling back to local store for getPatients:", e.message);
    }
  }
  let list = [...localStore.patients];
  if (filter) list = list.filter(filter);
  return list;
}

export async function getPatientById(id) {
  if (firestoreActive) {
    try {
      const s = await getDoc(doc(db, "patients", id));
      if (s.exists()) return { id: s.id, ...s.data() };
      return null;
    } catch (e) {
      console.warn("[Firestore Failover] Falling back to local store for getPatientById:", e.message);
    }
  }
  return localStore.patients.find((p) => p.id === id) || null;
}

export async function createPatient(patientData) {
  // Generate consistent ID if not provided
  const nextNumber =
    localStore.patients.reduce((max, p) => {
      const match = p.id && p.id.match(/^P-(\d+)$/);
      return match ? Math.max(max, parseInt(match[1], 10)) : max;
    }, 1000) + 1;
  const id = patientData.id || `P-${nextNumber}`;
  const record = {
    id,
    name: patientData.name,
    age: Number(patientData.age),
    gender: patientData.gender || "Other",
    phone: patientData.phone,
    shift: patientData.shift || "Morning",
    plan: patientData.plan || "Monthly",
    fee: Number(patientData.fee) || 0,
    status: patientData.status || "Active",
    diagnosis: patientData.diagnosis || "General Physiotherapy",
    joined: patientData.joined || getTodayString(),
    createdAt: new Date().toISOString()
  };

  if (firestoreActive) {
    try {
      await setDoc(doc(db, "patients", id), record);
    } catch (e) {
      console.warn("[Firestore Failover] Save to Firestore failed, saving to local store:", e.message);
    }
  }

  // Update local store as well
  const idx = localStore.patients.findIndex((p) => p.id === id);
  if (idx >= 0) {
    localStore.patients[idx] = record;
  } else {
    localStore.patients.unshift(record);
  }

  // Also automatically create an initial fee entry for the current month
  const feeId = `FEE-${Date.now()}`;
  const feeRecord = {
    id: feeId,
    patientId: id,
    month: getCurrentMonthString(),
    amount: record.fee,
    status: "Pending",
    paidDate: "",
    paymentMode: ""
  };
  localStore.fees.unshift(feeRecord);
  if (firestoreActive) {
    try {
      await setDoc(doc(db, "fees", feeId), feeRecord);
    } catch {}
  }

  saveLocalStore();
  return record;
}

export async function updatePatient(id, updateData) {
  let existing = await getPatientById(id);
  if (!existing) return null;

  const updated = {
    ...existing,
    ...updateData,
    id,
    age: updateData.age !== undefined ? Number(updateData.age) : existing.age,
    fee: updateData.fee !== undefined ? Number(updateData.fee) : existing.fee
  };

  if (firestoreActive) {
    try {
      await setDoc(doc(db, "patients", id), updated, { merge: true });
    } catch (e) {
      console.warn("[Firestore Failover] update to Firestore failed:", e.message);
    }
  }

  const idx = localStore.patients.findIndex((p) => p.id === id);
  if (idx >= 0) {
    localStore.patients[idx] = updated;
  } else {
    localStore.patients.push(updated);
  }
  saveLocalStore();
  return updated;
}

export async function deletePatient(id) {
  let existing = await getPatientById(id);
  if (!existing) return null;

  if (firestoreActive) {
    try {
      await deleteDoc(doc(db, "patients", id));
    } catch (e) {
      console.warn("[Firestore Failover] delete from Firestore failed:", e.message);
    }
  }

  localStore.patients = localStore.patients.filter((p) => p.id !== id);
  localStore.attendance = localStore.attendance.filter((a) => a.patientId !== id);
  localStore.fees = localStore.fees.filter((f) => f.patientId !== id);
  saveLocalStore();
  return existing;
}

// --- ATTENDANCE REPOSITORY ---
export async function getAttendance(filter) {
  if (firestoreActive) {
    try {
      const s = await getDocs(attendanceCol);
      let list = s.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (filter) list = list.filter(filter);
      return list;
    } catch (e) {
      console.warn("[Firestore Failover] Falling back to local store for attendance:", e.message);
    }
  }
  let list = [...localStore.attendance];
  if (filter) list = list.filter(filter);
  return list;
}

export async function recordAttendance({ patientId, date, status, shift, checkIn }) {
  const targetDate = date || getTodayString();
  const now = new Date();
  const timeFormatted =
    checkIn ||
    now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

  const item = {
    patientId,
    date: targetDate,
    status: status || "Present",
    shift: shift || "Morning",
    checkIn: status === "Present" ? timeFormatted : "—",
    updatedAt: now.toISOString()
  };

  // Find if existing record exists for patient on this date
  const existingIndex = localStore.attendance.findIndex(
    (a) => a.patientId === patientId && a.date === targetDate
  );

  let recordId;
  if (existingIndex >= 0) {
    recordId = localStore.attendance[existingIndex].id;
    localStore.attendance[existingIndex] = { id: recordId, ...item };
  } else {
    recordId = `ATT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    localStore.attendance.unshift({ id: recordId, ...item });
  }

  if (firestoreActive) {
    try {
      const q = query(
        attendanceCol,
        where("patientId", "==", patientId),
        where("date", "==", targetDate)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        await setDoc(snap.docs[0].ref, item, { merge: true });
        recordId = snap.docs[0].id;
      } else {
        const ref = await addDoc(attendanceCol, item);
        recordId = ref.id;
      }
    } catch (e) {
      console.warn("[Firestore Failover] save attendance failed:", e.message);
    }
  }

  saveLocalStore();
  return { id: recordId, ...item };
}

// --- FEES REPOSITORY ---
export async function getFees(filter) {
  if (firestoreActive) {
    try {
      const s = await getDocs(feesCol);
      let list = s.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (filter) list = list.filter(filter);
      return list;
    } catch (e) {
      console.warn("[Firestore Failover] Falling back to local store for fees:", e.message);
    }
  }
  let list = [...localStore.fees];
  if (filter) list = list.filter(filter);
  return list;
}

export async function createFee(data) {
  const id = `FEE-${Date.now()}`;
  const feeRecord = {
    id,
    patientId: data.patientId,
    month: data.month || getCurrentMonthString(),
    amount: Number(data.amount || 0),
    status: data.status || "Pending",
    paidDate: data.status === "Paid" ? data.paidDate || getTodayString() : "",
    paymentMode: data.paymentMode || (data.status === "Paid" ? "UPI" : "")
  };

  if (firestoreActive) {
    try {
      await setDoc(doc(db, "fees", id), feeRecord);
    } catch {}
  }

  localStore.fees.unshift(feeRecord);
  saveLocalStore();
  return feeRecord;
}

export async function updateFee(id, data) {
  const idx = localStore.fees.findIndex((f) => f.id === id);
  if (idx < 0) return null;

  const existing = localStore.fees[idx];
  const updated = {
    ...existing,
    ...data,
    id,
    amount: data.amount !== undefined ? Number(data.amount) : existing.amount,
    paidDate: data.status === "Paid" ? data.paidDate || existing.paidDate || getTodayString() : "",
    paymentMode: data.status === "Paid" ? data.paymentMode || existing.paymentMode || "UPI" : ""
  };

  if (firestoreActive) {
    try {
      await setDoc(doc(db, "fees", id), updated, { merge: true });
    } catch {}
  }

  localStore.fees[idx] = updated;
  saveLocalStore();
  return updated;
}

// --- SETTINGS REPOSITORY ---
export async function getSettings() {
  if (firestoreActive) {
    try {
      const snap = await getDocs(settingsCol);
      if (!snap.empty) {
        return { ...defaultSettings, ...snap.docs[0].data() };
      }
    } catch {}
  }
  return { ...defaultSettings, ...localStore.settings };
}

export async function updateSettings(data) {
  localStore.settings = { ...localStore.settings, ...data };
  if (firestoreActive) {
    try {
      await setDoc(doc(db, "settings", "clinic_profile"), localStore.settings, { merge: true });
    } catch {}
  }
  saveLocalStore();
  return localStore.settings;
}
