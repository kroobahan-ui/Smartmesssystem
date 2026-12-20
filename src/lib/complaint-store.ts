import { useSyncExternalStore } from "react";

export type ComplaintStatus = "pending" | "in_progress" | "resolved";

export type HostelComplaint = {
  id: string;
  block: string;
  floor: string;
  location: string;
  category: string;
  description: string;
  problemPhoto?: string;
  status: ComplaintStatus;
  createdAt: number;
  resolutionDescription?: string;
  completionPhoto?: string;
  resolvedAt?: number;
};

const STORAGE_KEY = "smartmess.hostelComplaints.v1";
let complaints: HostelComplaint[] = [];
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  } catch {
    // Storage can reject large payloads; submissions still remain in the API session.
  }
}

async function syncFromServer() {
  try {
    const response = await fetch("/api/complaints", {
      headers: { "x-staff-key": localStorage.getItem("smartmess.staffKey") ?? "" },
    });
    if (!response.ok) return;
    const payload = (await response.json()) as { complaints?: HostelComplaint[] };
    if (Array.isArray(payload.complaints)) {
      const merged = new Map<string, HostelComplaint>();
      complaints.forEach((complaint) => merged.set(complaint.id, complaint));
      payload.complaints.forEach((complaint) => merged.set(complaint.id, complaint));
      complaints = Array.from(merged.values()).sort((a, b) => b.createdAt - a.createdAt);
      persist();
      emit();
    }
  } catch {
    // Offline mode uses the local snapshot.
  }
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) complaints = JSON.parse(raw) as HostelComplaint[];
  } catch {
    complaints = [];
  }
  void syncFromServer();
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      complaints = JSON.parse(event.newValue) as HostelComplaint[];
      emit();
    } catch {
      // Ignore malformed cross-tab data.
    }
  });
}

function snapshot() {
  hydrate();
  return complaints;
}

export function useComplaints() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      hydrate();
      return () => listeners.delete(listener);
    },
    snapshot,
    () => [],
  );
}

export function generateComplaintId() {
  const date = new Date();
  const stamp = date.toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `HC-${stamp}-${random}`;
}

export async function submitComplaint(input: Omit<HostelComplaint, "id" | "status" | "createdAt">) {
  const complaint: HostelComplaint = {
    ...input,
    id: generateComplaintId(),
    status: "pending",
    createdAt: Date.now(),
  };

  complaints = [complaint, ...complaints];
  persist();
  emit();

  const response = await fetch("/api/complaints", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ complaint }),
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "Could not submit the complaint.");
  }

  const payload = (await response.json()) as { complaint: HostelComplaint };
  return payload.complaint;
}

export async function updateComplaint(
  id: string,
  update: Pick<HostelComplaint, "status"> &
    Partial<Pick<HostelComplaint, "resolutionDescription" | "completionPhoto">>,
) {
  const response = await fetch(`/api/complaints/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: {
      "content-type": "application/json",
      "x-staff-key": localStorage.getItem("smartmess.staffKey") ?? "demo",
    },
    body: JSON.stringify(update),
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "Could not update the complaint.");
  }

  const payload = (await response.json()) as { complaint: HostelComplaint };
  complaints = complaints.map((complaint) => (complaint.id === id ? payload.complaint : complaint));
  persist();
  emit();
  return payload.complaint;
}

export async function getComplaintById(id: string) {
  const normalized = id.trim().toUpperCase();
  const local = complaints.find((complaint) => complaint.id === normalized);
  if (local) return local;

  try {
    const response = await fetch(`/api/complaints/${encodeURIComponent(normalized)}`);
    if (!response.ok) return null;
    const payload = (await response.json()) as { complaint?: HostelComplaint };
    return payload.complaint ?? null;
  } catch {
    return null;
  }
}

export function complaintStatusLabel(status: ComplaintStatus) {
  if (status === "in_progress") return "In Progress";
  if (status === "resolved") return "Resolved";
  return "Pending";
}

export function complaintStatusClass(status: ComplaintStatus) {
  if (status === "resolved") return "bg-leaf-soft text-leaf";
  if (status === "in_progress") return "bg-amber-soft text-ink";
  return "bg-tomato-soft text-tomato";
}

export async function readCompressedImage(file: File, maxBytes = 2_500_000) {
  if (!file.type.startsWith("image/")) throw new Error("Please upload an image file.");
  if (file.size > 8_000_000) throw new Error("Image must be smaller than 8 MB.");

  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the image."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Could not process the image."));
      image.onload = () => {
        const maxDimension = 1400;
        const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) return reject(new Error("Could not process the image."));
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        let quality = 0.82;
        let result = canvas.toDataURL("image/jpeg", quality);
        while (result.length > maxBytes && quality > 0.4) {
          quality -= 0.1;
          result = canvas.toDataURL("image/jpeg", quality);
        }
        resolve(result);
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
