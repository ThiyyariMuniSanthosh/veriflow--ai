import React, { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth as firebaseAuth, db, isFirebaseWebConfigured } from "../services/firebase";
import type { HealthInfo, UserProfile } from "../types";

interface AuthContextValue {
  user: UserProfile | null;
  health: HealthInfo | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function profileFromFirebase(user: FirebaseUser): UserProfile {
  const now = new Date().toISOString();
  const emailName = user.email?.split("@")[0] ?? "";
  const displayName = user.displayName?.trim() || (emailName.length >= 2 ? emailName : "Developer");
  return {
    uid: user.uid,
    email: user.email ?? "",
    display_name: displayName,
    auth_mode: "firebase",
    // Firestore rules require an ISO 8601 timestamp; Firebase creationTime is a display string.
    created_at: user.metadata.creationTime
      ? new Date(user.metadata.creationTime).toISOString()
      : now,
    role: "developer",
    organization: "",
  };
}

async function syncUserProfile(user: FirebaseUser): Promise<UserProfile> {
  if (!db) throw new Error("Firebase Firestore is not configured. Check your VITE_FIREBASE_* settings.");
  const ref = doc(db, "users", user.uid);
  const snapshot = await getDoc(ref);
  const fallback = profileFromFirebase(user);
  if (!snapshot.exists()) {
    const now = new Date().toISOString();
    await setDoc(ref, {
      ...fallback,
      updated_at: now,
      created_at: fallback.created_at,
    });
    return fallback;
  }

  const saved = snapshot.data();
  const profile: UserProfile = {
    uid: user.uid,
    email: user.email ?? "",
    display_name: typeof saved.display_name === "string" ? saved.display_name : fallback.display_name,
    auth_mode: "firebase",
    created_at: typeof saved.created_at === "string" ? saved.created_at : fallback.created_at,
    role: typeof saved.role === "string" ? saved.role : "developer",
    organization: typeof saved.organization === "string" ? saved.organization : "",
  };

  if (profile.email !== saved.email || profile.display_name !== saved.display_name) {
    await setDoc(ref, {
      ...profile,
      updated_at: new Date().toISOString(),
    }, { merge: true });
  }
  return profile;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [health] = useState<HealthInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    if (!firebaseAuth?.currentUser) {
      setUser(null);
      return;
    }
    const profile = await syncUserProfile(firebaseAuth.currentUser);
    setUser(profile);
  };

  useEffect(() => {
    if (!isFirebaseWebConfigured || !firebaseAuth || !db) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          const profile = await syncUserProfile(firebaseUser);
          setUser(profile);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Unable to load the Firebase user profile:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    if (!firebaseAuth || !db) {
      throw new Error("Firebase is not configured. Add the Firebase web app settings before signing in.");
    }
    const credential = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
    setUser(await syncUserProfile(credential.user));
  };

  const register = async (email: string, password: string, displayName: string) => {
    if (!firebaseAuth || !db) {
      throw new Error("Firebase is not configured. Add the Firebase web app settings before creating an account.");
    }
    const cleanName = displayName.trim();
    if (cleanName.length < 2) throw new Error("Please enter a name with at least 2 characters.");
    const credential = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
    await updateProfile(credential.user, { displayName: cleanName });
    await credential.user.reload();
    setUser(await syncUserProfile(firebaseAuth.currentUser ?? credential.user));
  };

  const logout = async () => {
    if (firebaseAuth) await firebaseSignOut(firebaseAuth);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, health, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
