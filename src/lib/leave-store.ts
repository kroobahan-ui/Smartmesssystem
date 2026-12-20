import { useSyncExternalStore } from "react";

export type LeaveStatus =
  "waiting_parent" | "parent_approved" | "parent_rejected" | "staff_approved" | "staff_rejected";

export type LeaveHistoryEntry = {
  status: LeaveStatus;
  label: string;
  at: number;
  note?: string;
};

export type LeaveApplication = {
  id: string;
  rollNumber: string;
  parentPhone: string;
  leavingAt: string;
  returningAt: string;
  reason: string;
  otherReason?: string;
  remarks?: string;
  status: LeaveStatus;
  createdAt: number;
  history: LeaveHistoryEntry[];
  rejectionReason?: string;
  notificationStatus: "simulated";
};

const STORAGE_KEY = "smartmess.leaveApplications.v1";
let applications: LeaveApplication[] = [];
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) applications = parsed as LeaveApplication[];
    }
  } catch (error) {
    console.error("Could not load leave mockup data from local storage.", error);
  }
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      const parsed: unknown = JSON.parse(event.newValue);
      if (Array.isArray(parsed)) {
        applications = parsed as LeaveApplication[];
        emit();
      }
    } catch (error) {
      console.error("Could not synchronize leave mockup data between tabs.", error);
    }
  });
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  } catch (error) {
    console.error("Could not save leave mockup data.", error);
    throw new Error("Could not save the demo application in this browser.");
  }
  emit();
}

function snapshot() {
  hydrate();
  return applications;
}

export function useLeaveApplications() {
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

export function createLeaveApplication(
  input: Omit<LeaveApplication, "id" | "status" | "createdAt" | "history" | "notificationStatus">,
) {
  const createdAt = Date.now();
  const id = `LV-${new Date(createdAt).toISOString().slice(0, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const application: LeaveApplication = {
    ...input,
    id,
    status: "waiting_parent",
    createdAt,
    history: [{ status: "waiting_parent", label: "Waiting for Parent Approval", at: createdAt }],
    notificationStatus: "simulated",
  };
  applications = [application, ...applications];
  persist();
  return application;
}

export function updateLeaveApplication(id: string, status: LeaveStatus, note?: string) {
  const application = applications.find((item) => item.id === id);
  if (!application) throw new Error("Leave application not found.");

  if (status === "staff_approved" && application.status !== "parent_approved") {
    throw new Error("Staff approval is available only after parent approval.");
  }
  if (
    application.status === "parent_rejected" ||
    application.status === "staff_rejected" ||
    application.status === "staff_approved"
  ) {
    throw new Error("This leave application is already closed.");
  }
  if (status === "parent_approved" || status === "parent_rejected") {
    if (application.status !== "waiting_parent")
      throw new Error("Parent approval has already been recorded.");
  }
  if (
    (status === "staff_approved" || status === "staff_rejected") &&
    application.status !== "parent_approved"
  ) {
    throw new Error("Only parent-approved applications can be reviewed by staff.");
  }

  const labels: Record<LeaveStatus, string> = {
    waiting_parent: "Waiting for Parent Approval",
    parent_approved: "Parent Approved",
    parent_rejected: "Parent Rejected",
    staff_approved: "Staff Approved – Leave Granted",
    staff_rejected: "Staff Rejected",
  };
  const updated: LeaveApplication = {
    ...application,
    status,
    rejectionReason: status === "staff_rejected" ? note?.trim() : application.rejectionReason,
    history: [
      ...application.history,
      { status, label: labels[status], at: Date.now(), note: note?.trim() || undefined },
    ],
  };
  applications = applications.map((item) => (item.id === id ? updated : item));
  persist();
  return updated;
}

export const LEAVE_STATUS_LABEL: Record<LeaveStatus, string> = {
  waiting_parent: "Waiting for Parent Approval",
  parent_approved: "Parent Approved",
  parent_rejected: "Parent Rejected",
  staff_approved: "Staff Approved – Leave Granted",
  staff_rejected: "Staff Rejected",
};

export function leaveStatusClass(status: LeaveStatus) {
  if (status === "staff_approved" || status === "parent_approved") return "bg-leaf-soft text-leaf";
  if (status === "parent_rejected" || status === "staff_rejected")
    return "bg-tomato-soft text-tomato";
  return status === "waiting_parent" ? "bg-amber-soft text-ink" : "bg-soft text-foreground";
}
