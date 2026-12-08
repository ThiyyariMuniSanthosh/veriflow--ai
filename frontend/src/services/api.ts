import { auth as firebaseAuth, db as firestoreDb } from "./firebase";
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from "firebase/firestore";
import type {
  AssistantContextAnalysis,
  AssistantMessageRecord,
  EngineCategory,
  EvidenceRecord,
  HealthInfo,
  ProjectRecord,
  RecommendationRecord,
  ReportRecord,
  RequirementRecord,
  RunComparisonResponse,
  UserProfile,
  VerificationResultRecord,
  VerificationRunRecord,
} from "../types";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";
const TOKEN_KEY = "veriflow_access_token";

export function getStoredToken(): string | null {
  try {
    return typeof localStorage !== "undefined" && typeof localStorage.getItem === "function"
      ? localStorage.getItem(TOKEN_KEY)
      : null;
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (typeof localStorage === "undefined" || typeof localStorage.setItem !== "function") return;
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const message =
      (data && (data.detail || data.message)) ||
      `Request failed with status ${res.status}`;
    throw new Error(typeof message === "string" ? message : JSON.stringify(message));
  }
  return data as T;
}

export const api = {
  health: () => request<HealthInfo>("/health"),

  register: (payload: { email: string; password: string; display_name: string }) =>
    request<{ access_token: string; user: UserProfile }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ access_token: string; user: UserProfile }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  me: () => request<UserProfile>("/auth/me"),

  updateMe: (payload: { display_name?: string; organization?: string }) =>
    request<UserProfile>("/auth/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  listProjects: async () => {
    if (firestoreDb && firebaseAuth?.currentUser) {
      const q = query(collection(firestoreDb, "projects"), where("user_id", "==", firebaseAuth.currentUser.uid));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((item) => item.data() as ProjectRecord)
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
    }
    return request<ProjectRecord[]>("/projects");
  },

  getProject: async (id: string) => {
    if (firestoreDb && firebaseAuth?.currentUser) {
      const snapshot = await getDoc(doc(firestoreDb, "projects", id));
      if (!snapshot.exists() || snapshot.data().user_id !== firebaseAuth.currentUser.uid) {
        throw new Error("Project not found or access denied.");
      }
      return snapshot.data() as ProjectRecord;
    }
    return request<ProjectRecord>("/projects/" + id);
  },

  createProject: async (payload: {
    name: string;
    description: string;
    intended_users: string;
    tech_stack: string[];
    target_url?: string | null;
    authorized_target_confirmed: boolean;
  }) => {
    if (firestoreDb && firebaseAuth?.currentUser) {
      const id = doc(collection(firestoreDb, "projects")).id;
      const now = new Date().toISOString();
      const project: ProjectRecord = {
        id, user_id: firebaseAuth.currentUser.uid, ...payload,
        selected_engines: [], detected_category: "general",
        source_files_count: 0, source_label: "No files uploaded",
        latest_run_id: null, created_at: now, updated_at: now,
      };
      await setDoc(doc(firestoreDb, "projects", id), project);
      return project;
    }
    return request<ProjectRecord>("/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateProject: async (
    id: string,
    payload: Partial<{
      name: string;
      description: string;
      intended_users: string;
      tech_stack: string[];
      target_url: string | null;
      authorized_target_confirmed: boolean;
      selected_engines: EngineCategory[];
    }>
  ) => {
    if (firestoreDb && firebaseAuth?.currentUser) {
      const ref = doc(firestoreDb, "projects", id);
      const snapshot = await getDoc(ref);
      if (!snapshot.exists() || snapshot.data().user_id !== firebaseAuth.currentUser.uid) {
        throw new Error("Project not found or access denied.");
      }
      const updated = { ...payload, updated_at: new Date().toISOString() };
      await updateDoc(ref, updated);
      return { ...snapshot.data(), ...updated } as ProjectRecord;
    }
    return request<ProjectRecord>("/projects/" + id, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  deleteProject: async (id: string) => {
    if (firestoreDb && firebaseAuth?.currentUser) {
      const ref = doc(firestoreDb, "projects", id);
      const snapshot = await getDoc(ref);
      if (!snapshot.exists() || snapshot.data().user_id !== firebaseAuth.currentUser.uid) {
        throw new Error("Project not found or access denied.");
      }
      await deleteDoc(ref);
      return;
    }
    return request<void>("/projects/" + id, { method: "DELETE" });
  },

  listFiles: (projectId: string) =>
    request<{ project_id: string; files: Array<{ path: string; size_bytes: number }> }>(
      `/projects/${projectId}/files`
    ),

  uploadFiles: (projectId: string, files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append("files", f, f.webkitRelativePath || f.name));
    return request<{ project_id: string; files: string[]; count: number }>(
      `/projects/${projectId}/upload`,
      { method: "POST", body: form }
    );
  },

  loadSample: (projectId: string, variant: "flawed" | "fixed") =>
    request<{ project_id: string; variant: string; files: string[]; count: number }>(
      `/projects/${projectId}/load-sample/${variant}`,
      { method: "POST" }
    ),

  listRequirements: (projectId: string) =>
    request<RequirementRecord[]>(`/projects/${projectId}/requirements`),

  createRequirement: (
    projectId: string,
    payload: {
      title: string;
      description: string;
      req_type: "functional" | "non_functional";
      priority: "critical" | "high" | "medium" | "low";
      expected_behavior: string;
      linked_engines: EngineCategory[];
    }
  ) =>
    request<RequirementRecord>(`/projects/${projectId}/requirements`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deleteRequirement: (projectId: string, reqId: string) =>
    request<void>(`/projects/${projectId}/requirements/${reqId}`, { method: "DELETE" }),

  startVerification: (
    projectId: string,
    payload: {
      engines: EngineCategory[];
      run_label?: string;
      target_url_override?: string | null;
      authorized_target_confirmed?: boolean;
    },
    sync = false
  ) =>
    request<VerificationRunRecord>(`/projects/${projectId}/verify?sync=${sync}`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listRuns: (projectId: string) =>
    request<VerificationRunRecord[]>(`/projects/${projectId}/runs`),

  getRun: (projectId: string, runId: string) =>
    request<VerificationRunRecord>(`/projects/${projectId}/runs/${runId}`),

  getRunResults: (projectId: string, runId: string) =>
    request<VerificationResultRecord[]>(`/projects/${projectId}/runs/${runId}/results`),

  getRunEvidence: (projectId: string, runId: string, category?: string, status?: string) => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (status) params.set("status", status);
    const qs = params.toString();
    return request<EvidenceRecord[]>(
      `/projects/${projectId}/runs/${runId}/evidence${qs ? `?${qs}` : ""}`
    );
  },

  compareRuns: (projectId: string, baselineRunId: string, currentRunId: string) =>
    request<RunComparisonResponse>(
      `/projects/${projectId}/compare?baseline_run_id=${encodeURIComponent(
        baselineRunId
      )}&current_run_id=${encodeURIComponent(currentRunId)}`
    ),

  listAllRecommendations: (filters?: {
    project_id?: string;
    severity?: string;
    category?: string;
    status?: string;
  }) => {
    const params = new URLSearchParams();
    if (filters?.project_id) params.set("project_id", filters.project_id);
    if (filters?.severity) params.set("severity", filters.severity);
    if (filters?.category) params.set("category", filters.category);
    if (filters?.status) params.set("status", filters.status);
    const qs = params.toString();
    return request<RecommendationRecord[]>(`/recommendations${qs ? `?${qs}` : ""}`);
  },

  listProjectRecommendations: (projectId: string, runId?: string) =>
    request<RecommendationRecord[]>(
      `/projects/${projectId}/recommendations${runId ? `?run_id=${encodeURIComponent(runId)}` : ""}`
    ),

  updateRecommendationStatus: (recId: string, newStatus: "open" | "in_progress" | "resolved") =>
    request<RecommendationRecord>(`/recommendations/${recId}/status?new_status=${newStatus}`, {
      method: "PATCH",
    }),

  getAssistantContext: (projectId: string) =>
    request<AssistantContextAnalysis>(`/projects/${projectId}/assistant/context`),

  listAssistantMessages: (projectId: string) =>
    request<AssistantMessageRecord[]>(`/projects/${projectId}/assistant/messages`),

  sendAssistantMessage: (projectId: string, message: string, runId?: string) =>
    request<AssistantMessageRecord[]>(`/projects/${projectId}/assistant/messages`, {
      method: "POST",
      body: JSON.stringify({ message, run_id: runId }),
    }),

  listReports: (projectId: string) =>
    request<ReportRecord[]>(`/projects/${projectId}/reports`),

  createReport: (
    projectId: string,
    payload: { run_id?: string; title?: string; format: "json" | "markdown" | "html" }
  ) =>
    request<ReportRecord>(`/projects/${projectId}/reports`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deleteReport: (projectId: string, reportId: string) =>
    request<void>(`/projects/${projectId}/reports/${reportId}`, { method: "DELETE" }),
};
