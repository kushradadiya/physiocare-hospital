import { initDatabase, isFirestoreActive, syncLocalToFirestore, getLoadedFirebaseConfig } from "./db.js";

async function runSync() {
  console.log("==================================================");
  console.log("  PhysioCare — Firebase Firestore Sync Utility   ");
  console.log("==================================================");

  const initResult = await initDatabase();
  const config = getLoadedFirebaseConfig();

  if (!isFirestoreActive()) {
    console.error("\n❌ Cannot sync: Firebase Cloud Firestore is not active.");
    if (config.apiKey && (config.apiKey.includes("PASTE_YOUR") || config.apiKey.includes("YOUR_"))) {
      console.error("👉 Reason: firebase.config.json contains placeholder values.");
      console.error("👉 Please update 'firebase.config.json' with your actual Firebase Web App credentials.");
    } else {
      console.error("👉 Reason: Check your Firebase Firestore Security Rules in Firebase Console:");
      console.error("   https://console.firebase.google.com/project/" + (config.projectId || "") + "/firestore/rules");
      console.error("   Make sure rules allow read & write: 'allow read, write: if true;'");
    }
    process.exit(1);
  }

  console.log(`\nConnected to Firebase project: ${config.projectId}`);
  console.log("Starting data synchronization from local db.json to Firebase Cloud Firestore...\n");

  try {
    const stats = await syncLocalToFirestore();
    console.log("✅ Synchronization complete!");
    console.log(`   - Patients synced:   ${stats.patients}`);
    console.log(`   - Invoices/Fees:     ${stats.fees}`);
    console.log(`   - Attendance logs:   ${stats.attendance}`);
    console.log(`   - Clinic settings:   ${stats.settings ? "Synced" : "Skipped"}`);
    console.log(`\n🎉 You can now view your registered patients in the Firebase Console:`);
    console.log(`👉 https://console.firebase.google.com/project/${config.projectId}/firestore/data\n`);
    process.exit(0);
  } catch (err) {
    console.error("❌ Synchronization error:", err.message);
    process.exit(1);
  }
}

runSync();
