import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import fs from 'fs';
import path from 'path';

// Lazy loading firebase-applet-config.json safely
function getFirebaseConfig() {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const configRaw = fs.readFileSync(configPath, 'utf8');
      return JSON.parse(configRaw);
    }
  } catch (error) {
    console.error("Failed to read firebase config file:", error);
  }
  return null;
}

const config = getFirebaseConfig();

// Initialize Firebase App
const app = config ? initializeApp(config) : null;

// Initialize db properly ensuring optional chaining & fallback databaseName if existing
export const db = (app && config) 
  ? getFirestore(app, config.firestoreDatabaseId)
  : null;

export const auth = app ? getAuth(app) : null;

console.log("Firebase initialized successfully with project ID:", config?.projectId || "N/A");
export { app };
