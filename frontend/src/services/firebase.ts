import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

// Firebase web-app configuration is public client configuration.
// Environment variables can override these defaults for other deployments.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDCCC8o607k1qjsYXe2cQ1vvGZwHmUTPu0",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "veriflow-ai-prod.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "veriflow-ai-prod",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "veriflow-ai-prod.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "569551287534",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:569551287534:web:38cd3f060c33ae93ce6fff",
};

export const isFirebaseWebConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.authDomain
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseWebConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export { app, auth, db };
