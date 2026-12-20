import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { Card, Footer, Label, TopBar } from "@/components/mess/ui";
import {
  createLeaveApplication,
  LEAVE_STATUS_LABEL,
  leaveStatusClass,
  updateLeaveApplication,
  useLeaveApplications,
  type LeaveApplication,
  type LeaveStatus,
} from "@/lib/leave-store";

export const Route = createFileRoute("/leave")({
  head: () => ({ meta: [{ title: "HMS Leave Portal — Smart Mess System" }] }),
  component: StudentLeavePortal,
});

const REASONS = [
  "Weekly Off",
  "Festival",
  "Medical",
  "Personal Reason",
  "Family Function",
  "Emergency",
  "Other",
];

function StudentLeavePortal() {
  const allApplications = useLeaveApplications();
  const rollNumber =
    typeof window === "undefined" ? "" : (localStorage.getItem("smartmess.rollNumber") ?? "");
  const applications = useMemo(
    () => allApplications.filter((application) => application.rollNumber === rollNumber),
    [allApplications, rollNumber],
  );
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [parentDemoId, setParentDemoId] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    const formData = new FormData(event.currentTarget);
    const parentPhone = String(formData.get("parentPhone") ?? "").trim();
    const leavingAt = `${formData.get("leavingDate")}T${formData.get("leavingTime")}`;
    const returningAt = `${formData.get("returningDate")}T${formData.get("returningTime")}`;
    const leaveReason =
      reason === "Other" ? String(formData.get("otherReason") ?? "").trim() : reason;
    const phoneDigits = parentPhone.replace(/\D/g, "");

    if (!rollNumber) {
      setError("Sign in first so this demo request can be associated with your student account.");
      return;
    }
    if (!/^\+\d{8,15}$/.test(parentPhone.replace(/[\s()-]/g, "")) || phoneDigits.length < 8) {
      setError("Enter a parent WhatsApp number with country code, for example +919876543210.");
      return;
    }
    if (
      !formData.get("leavingDate") ||
      !formData.get("leavingTime") ||
      !formData.get("returningDate") ||
      !formData.get("returningTime") ||
      !leaveReason
    ) {
      setError("Complete all required leave details.");
      return;
    }
    if (new Date(returningAt).getTime() <= new Date(leavingAt).getTime()) {
      setError("Expected return date and time must be later than departure.");
      return;
    }

    try {
      const application = createLeaveApplication({
        rollNumber,
        parentPhone,
        leavingAt,
        returningAt,
        reason,
        otherReason: reason === "Other" ? leaveReason : undefined,
        remarks: String(formData.get("remarks") ?? "").trim() || undefined,
      });
      setSuccess(`Demo leave request created: ${application.id}`);
      setParentDemoId(application.id);
      event.currentTarget.reset();
      setReason("");
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Could not create the demo request.",
      );
    }
  };

  const simulateParentDecision = (
    application: LeaveApplication,
    status: "parent_approved" | "parent_rejected",
  ) => {
    try {
      updateLeaveApplication(application.id, status);
      setParentDemoId(null);
    } catch (decisionError) {
      setError(
        decisionError instanceof Error ? decisionError.message : "Could not record demo decision.",
      );
    }
  };

  return (
    <div className="min-h-screen">
      <TopBar />
      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
        <section className="sm-rise relative overflow-hidden rounded-[2rem] bg-ink p-5 text-ink-foreground shadow-[0_28px_60px_rgba(38,26,20,0.22)] sm:p-6">
          <div className="pointer-events-none absolute -right-10 -top-8 size-40 rounded-full bg-tomato/20 blur-2xl" />
          <Label>Student services</Label>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">HMS Leave Portal</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-foreground/65">
            Apply for hostel leave and follow the parent-to-staff approval steps.
          </p>
        </section>

        <Card>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <Label>New application</Label>
              <h2 className="mt-1 font-display text-2xl font-bold">Apply for leave</h2>
            </div>
            <span className="rounded-full bg-soft px-3 py-1.5 font-mono text-xs">
              Student · {rollNumber || "not signed in"}
            </span>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <label>
              <FieldLabel>Student roll number *</FieldLabel>
              <input
                value={rollNumber}
                readOnly
                className="mt-2 w-full rounded-2xl border border-input bg-soft px-4 py-3 font-mono text-sm text-muted-foreground"
              />
            </label>
            <label>
              <FieldLabel>Parent WhatsApp number *</FieldLabel>
              <input
                name="parentPhone"
                type="tel"
                required
                placeholder="+919876543210"
                className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <DateTimeField dateName="leavingDate" timeName="leavingTime" label="Leaving" />
            <DateTimeField
              dateName="returningDate"
              timeName="returningTime"
              label="Expected return"
            />
            <label>
              <FieldLabel>Leave reason *</FieldLabel>
              <select
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required
                className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">Select a reason</option>
                {REASONS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            {reason === "Other" && (
              <label>
                <FieldLabel>Explain the reason *</FieldLabel>
                <input
                  name="otherReason"
                  required
                  minLength={3}
                  className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
              </label>
            )}
            <label className="sm:col-span-2">
              <FieldLabel>Additional remarks</FieldLabel>
              <textarea
                name="remarks"
                maxLength={500}
                rows={3}
                placeholder="Optional information for the parent and hostel staff"
                className="mt-2 w-full resize-y rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            {error && (
              <p className="sm:col-span-2 rounded-xl bg-tomato-soft px-3 py-2 text-sm text-tomato">
                {error}
              </p>
            )}
            {success && (
              <p className="sm:col-span-2 rounded-xl bg-leaf-soft px-3 py-2 text-sm text-leaf">
                {success}
              </p>
            )}
            <button
              type="submit"
              className="btn-primary-3d sm:col-span-2 rounded-2xl px-5 py-3.5 font-semibold text-primary-foreground"
            >
              APPLY FOR LEAVE
            </button>
          </form>
        </Card>

        <section className="space-y-4">
          <div>
            <Label>Student dashboard</Label>
            <h2 className="mt-1 font-display text-2xl font-bold">My Leave Applications</h2>
          </div>
          {!applications.length ? (
            <Card>
              <p className="text-sm text-muted-foreground">
                No demo leave requests yet. Submit the form above to begin.
              </p>
            </Card>
          ) : (
            applications.map((application) => (
              <Card key={application.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Label>Application ID</Label>
                    <p className="mt-1 font-mono text-lg font-bold">{application.id}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${leaveStatusClass(application.status)}`}
                  >
                    {LEAVE_STATUS_LABEL[application.status]}
                  </span>
                </div>
                <LeaveDetails application={application} />
                <ApprovalTimeline application={application} />
                {application.status === "waiting_parent" && (
                  <div className="mt-4 rounded-2xl border border-amber/30 bg-amber-soft/35 p-4">
                    <p className="font-semibold">Parent WhatsApp message preview</p>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {buildParentMessage(application)}
                    </p>
                    <p className="mt-2 font-mono text-[10px] text-amber">
                      Preview for {application.parentPhone} · WhatsApp notifications are not
                      configured
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        onClick={() => simulateParentDecision(application, "parent_approved")}
                        className="rounded-xl bg-leaf px-4 py-2 text-sm font-semibold text-white"
                      >
                        Simulate parent approve
                      </button>
                      <button
                        onClick={() => simulateParentDecision(application, "parent_rejected")}
                        className="rounded-xl bg-tomato px-4 py-2 text-sm font-semibold text-white"
                      >
                        Simulate parent reject
                      </button>
                    </div>
                    {parentDemoId === application.id && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Use the buttons to continue the demo workflow.
                      </p>
                    )}
                  </div>
                )}
                {application.status === "parent_approved" && (
                  <p className="mt-4 rounded-xl bg-leaf-soft p-3 text-sm text-leaf">
                    Parent approved. This request is now available for staff review.
                  </p>
                )}
                {application.rejectionReason && (
                  <p className="mt-4 rounded-xl bg-tomato-soft p-3 text-sm text-tomato">
                    Staff rejection reason: {application.rejectionReason}
                  </p>
                )}
              </Card>
            ))
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
      {children}
    </span>
  );
}

function DateTimeField({
  dateName,
  timeName,
  label,
}: {
  dateName: string;
  timeName: string;
  label: string;
}) {
  return (
    <fieldset className="grid grid-cols-2 gap-2">
      <legend className="col-span-2">
        <FieldLabel>{label} date and time *</FieldLabel>
      </legend>
      <input
        name={dateName}
        type="date"
        required
        className="mt-2 min-w-0 rounded-2xl border border-input bg-background px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
      />
      <input
        name={timeName}
        type="time"
        required
        className="mt-2 min-w-0 rounded-2xl border border-input bg-background px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
      />
    </fieldset>
  );
}

function LeaveDetails({ application }: { application: LeaveApplication }) {
  const value = (date: string) =>
    new Date(date).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  return (
    <div className="mt-4 grid gap-2 sm:grid-cols-2">
      <Detail label="Leaving" value={value(application.leavingAt)} />
      <Detail label="Expected return" value={value(application.returningAt)} />
      <Detail
        label="Reason"
        value={
          application.reason === "Other" ? (application.otherReason ?? "Other") : application.reason
        }
      />
      {application.remarks && <Detail label="Remarks" value={application.remarks} />}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-soft p-3">
      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}

function ApprovalTimeline({ application }: { application: LeaveApplication }) {
  const steps: {
    label: string;
    eventStatus?: LeaveStatus;
    completed: boolean;
    rejected?: boolean;
  }[] = [
    { label: "Submitted", completed: true },
    {
      label:
        application.status === "parent_rejected"
          ? "Parent Rejected"
          : application.status === "waiting_parent"
            ? "Waiting for Parent Approval"
            : "Parent Approved",
      eventStatus: application.status === "parent_rejected" ? "parent_rejected" : "parent_approved",
      completed: application.status !== "waiting_parent",
      rejected: application.status === "parent_rejected",
    },
    {
      label:
        application.status === "staff_rejected"
          ? "Staff Rejected"
          : application.status === "staff_approved"
            ? "Staff Approved – Leave Granted"
            : application.status === "parent_approved"
              ? "Waiting for Staff Approval"
              : "Staff Approval (after parent)",
      eventStatus: application.status === "staff_rejected" ? "staff_rejected" : "staff_approved",
      completed: application.status === "staff_rejected" || application.status === "staff_approved",
      rejected: application.status === "staff_rejected",
    },
  ];
  return (
    <div className="mt-5">
      <Label>Approval progress</Label>
      <ol className="mt-3 grid gap-3 sm:grid-cols-3">
        {steps.map((step, index) => {
          const entry = step.eventStatus
            ? application.history.find((item) => item.status === step.eventStatus)
            : undefined;
          const current =
            index === 1
              ? application.status === "waiting_parent"
              : index === 2 && application.status === "parent_approved";
          return (
            <li key={step.label} className="flex items-start gap-2 rounded-xl bg-soft p-3">
              <span
                className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${step.completed ? (step.rejected ? "bg-tomato text-white" : "bg-leaf text-white") : current ? "bg-amber text-ink" : "bg-background text-muted-foreground"}`}
              >
                {step.completed ? (step.rejected ? "×" : "✓") : index + 1}
              </span>
              <div>
                <p className="text-xs font-semibold">{step.label}</p>
                <p className="mt-1 font-mono text-[9px] text-muted-foreground">
                  {index === 0
                    ? new Date(application.createdAt).toLocaleString()
                    : entry
                      ? new Date(entry.at).toLocaleString()
                      : "Waiting"}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function buildParentMessage(application: LeaveApplication) {
  return `HMS LEAVE REQUEST · ${application.id} | Student: ${application.rollNumber} | Leaving: ${new Date(application.leavingAt).toLocaleString()} | Returning: ${new Date(application.returningAt).toLocaleString()} | Reason: ${application.reason === "Other" ? application.otherReason : application.reason}. Demo approve/reject buttons are shown below; no message was sent.`;
}
