import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

// Firebase web-app configuration is public client configuration.
// Environment variables can override these defaults for other deployments.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyB-UONABS_5t3tig0sczMvoo57ZiNg8BZ8",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "veriflowai.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "veriflowai",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "veriflowai.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "583550045739",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:583550045739:web:b4cf64d2010cb0f13fe46e",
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
