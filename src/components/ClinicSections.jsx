import React, { useState } from "react";
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  Box,
  Activity,
  Sparkles,
  TrendingUp,
  UserCheck,
  XCircle
} from "lucide-react";
import { RehabAnatomy3D } from "./three/RehabAnatomy3D";
import { TiltCard } from "./ui/MotionPrimitives";
import { getTodayString } from "../data/clinicStorage";

const REHAB_MODELS = [
  {
    id: "spine",
    title: "3D Spine & Posture Alignment",
    protocol: "Lumbar Decompression, IFT & Core Stabilization",
    target: "L4–L5 Disc Bulge, Cervical Spondylosis, Sciatica",
    duration: "35 min / session"
  },
  {
    id: "joint",
    title: "3D Joint & Knee ROM Simulator",
    protocol: "Patellar Mobilization, Quadriceps Strengthening & CPM",
    target: "ACL Post-Op Rehab, Frozen Shoulder, Osteoarthritis",
    duration: "40 min / session"
  },
  {
    id: "pulse",
    title: "3D Electrotherapy & Muscle Pulse",
    protocol: "TENS, Ultrasound Therapy & Neuromuscular Stimulation",
    target: "Acute Muscle Spasm, Sports Injury & Trigger Points",
    duration: "25 min / session"
  }
];

export function RehabLab3DPage() {
  const [selectedModel, setSelectedModel] = useState("spine");
  const activeInfo = REHAB_MODELS.find((m) => m.id === selectedModel) || REHAB_MODELS[0];

  return (
    <>
      <div className="page-head">
        <div>
          <small>INTERACTIVE 3D PHYSIOTHERAPY LAB</small>
          <h1>3D Anatomy &amp; Rehab Visualizer</h1>
          <p>Drag to orbit 3D biomechanical models and inspect clinical treatment protocols.</p>
        </div>
      </div>

      <div className="rehab-3d-panel">
        <div className="rehab-3d-grid">
          <div>
            <span className="pill">
              <Box style={{ width: 12, height: 12, verticalAlign: "middle", marginRight: 5 }} />
              Interactive WebGL Model
            </span>
            <h2 style={{ fontSize: 22, margin: "12px 0 8px" }}>{activeInfo.title}</h2>
            <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.6, margin: "0 0 14px" }}>
              Use this real-time 3D visualizer during patient consultations to explain posture mechanics, joint range-of-motion (ROM), and electrotherapy recovery plans.
            </p>

            <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
              <div style={{ padding: "12px 14px", borderRadius: 10, background: "var(--surface-2)", border: "1px solid var(--border)" }}>
                <small style={{ fontSize: 10, color: "var(--accent-bright)", fontWeight: 700 }}>RECOMMENDED PROTOCOL</small>
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>{activeInfo.protocol}</div>
              </div>
              <div style={{ padding: "12px 14px", borderRadius: 10, background: "var(--surface-2)", border: "1px solid var(--border)" }}>
                <small style={{ fontSize: 10, color: "var(--accent-bright)", fontWeight: 700 }}>TARGET CONDITIONS</small>
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>{activeInfo.target}</div>
              </div>
              <div style={{ padding: "12px 14px", borderRadius: 10, background: "var(--surface-2)", border: "1px solid var(--border)" }}>
                <small style={{ fontSize: 10, color: "var(--accent-bright)", fontWeight: 700 }}>AVERAGE SESSION</small>
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>{activeInfo.duration}</div>
              </div>
            </div>

            <div className="rehab-tabs">
              {REHAB_MODELS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedModel(m.id)}
                  className={selectedModel === m.id ? "primary btn-sm" : "secondary btn-sm"}
                >
                  <Sparkles style={{ width: 13, height: 13 }} />
                  <span>{m.id.toUpperCase()} 3D</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ borderRadius: 14, background: "var(--surface-2)", border: "1px solid var(--border)", overflow: "hidden" }}>
            <RehabAnatomy3D model={selectedModel} height="380px" />
          </div>
        </div>
      </div>
    </>
  );
}

export function AppointmentsPage({ patients, appointments, onAddAppointment, onUpdateStatus }) {
  const [patientId, setPatientId] = useState(patients[0]?.id || "");
  const [date, setDate] = useState(getTodayString());
  const [time, setTime] = useState("10:30 AM");
  const [therapy, setTherapy] = useState("IFT & Manual Mobilization");

  const handleCreate = (e) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === patientId) || patients[0];
    if (!patient) return;
    onAddAppointment({
      patientId: patient.id,
      patientName: patient.name,
      date,
      time,
      therapy
    });
  };

  return (
    <>
      <div className="page-head">
        <div>
          <small>THERAPY SLOT SCHEDULER</small>
          <h1>Appointments &amp; Sessions</h1>
          <p>Book physiotherapy sessions, assign modalities, and track completion.</p>
        </div>
      </div>

      <div className="two">
        <TiltCard className="card">
          <div className="card-head">
            <div>
              <h2>Scheduled Therapy Slots</h2>
              <p>{appointments.length} total appointments</p>
            </div>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>PATIENT</th>
                  <th>DATE &amp; TIME</th>
                  <th>THERAPY</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((apt) => (
                  <tr key={apt.id}>
                    <td><b>{apt.patientName}</b></td>
                    <td>{apt.date} • {apt.time}</td>
                    <td>{apt.therapy}</td>
                    <td>
                      <span className={apt.status === "Completed" ? "badge-paid" : apt.status === "Cancelled" ? "absent" : "badge-pending"}>
                        ● {apt.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="success-btn btn-sm"
                          onClick={() => onUpdateStatus(apt.id, "Completed")}
                        >
                          <CheckCircle2 style={{ width: 13, height: 13 }} /> Done
                        </button>
                        <button
                          type="button"
                          className="danger btn-sm"
                          onClick={() => onUpdateStatus(apt.id, "Cancelled")}
                        >
                          <XCircle style={{ width: 13, height: 13 }} /> Cancel
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TiltCard>

        <TiltCard className="card">
          <div className="card-head">
            <div>
              <h2>Book New Session</h2>
              <p>Assign slot &amp; physiotherapy modality</p>
            </div>
          </div>
          <form className="form" style={{ gridTemplateColumns: "1fr" }} onSubmit={handleCreate}>
            <label>
              Select Patient
              <select value={patientId} onChange={(e) => setPatientId(e.target.value)} required>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.id})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Session Date
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </label>
            <label>
              Time Slot
              <select value={time} onChange={(e) => setTime(e.target.value)}>
                <option>08:30 AM</option>
                <option>10:00 AM</option>
                <option>11:30 AM</option>
                <option>05:30 PM</option>
                <option>07:00 PM</option>
                <option>08:15 PM</option>
              </select>
            </label>
            <label>
              Therapy Modality
              <input value={therapy} onChange={(e) => setTherapy(e.target.value)} required />
            </label>
            <button type="submit" className="primary" style={{ justifyContent: "center" }}>
              <CalendarPlus /> Schedule Appointment
            </button>
          </form>
        </TiltCard>
      </div>
    </>
  );
}

export function RecoveryTrackerPage({ patients, onUpdateRecovery }) {
  return (
    <>
      <div className="page-head">
        <div>
          <small>CLINICAL OUTCOME ANALYTICS</small>
          <h1>Patient Recovery &amp; Mobility Tracker</h1>
          <p>Monitor pain score reduction, joint Range-of-Motion (ROM %), and session milestones.</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 16 }}>
        {patients.map((p) => {
          const mobility = p.mobilityPct ?? 72;
          const pain = p.painScore ?? 4;
          const completed = p.sessionsCompleted ?? 8;
          const total = p.totalSessions ?? 15;
          const sessionPct = Math.min(100, Math.round((completed / total) * 100));

          return (
            <TiltCard key={p.id} className="stat">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div>
                  <strong style={{ fontSize: 16, display: "block" }}>{p.name}</strong>
                  <small style={{ color: "var(--text-muted)", fontSize: 11 }}>{p.diagnosis || "Physiotherapy Rehab"}</small>
                </div>
                <span className="pill">{p.id}</span>
              </div>

              <div style={{ marginTop: 14, display: "grid", gap: 12 }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 5 }}>
                    <span>Mobility / ROM</span>
                    <b>{mobility}%</b>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${mobility}%` }} />
                  </div>
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 5 }}>
                    <span>Sessions Completed</span>
                    <b>{completed} / {total} ({sessionPct}%)</b>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${sessionPct}%`, background: "linear-gradient(90deg, #8b5cf6, #14b8a6)" }} />
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 6, borderTop: "1px solid var(--border)" }}>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                    Pain Level: <b style={{ color: pain <= 3 ? "#10b981" : "#f59e0b" }}>{pain}/10</b>
                  </span>
                  <button
                    type="button"
                    className="success-btn btn-sm"
                    onClick={() => onUpdateRecovery(p.id)}
                  >
                    <TrendingUp style={{ width: 13, height: 13 }} /> Log Progress
                  </button>
                </div>
              </div>
            </TiltCard>
          );
        })}
      </div>
    </>
  );
}
