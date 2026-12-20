import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, Footer, Label, TopBar } from "@/components/mess/ui";
import {
  LEAVE_STATUS_LABEL,
  leaveStatusClass,
  updateLeaveApplication,
  useLeaveApplications,
  type LeaveApplication,
} from "@/lib/leave-store";

export const Route = createFileRoute("/staff/leaves")({
  head: () => ({ meta: [{ title: "Student Leave Requests — Staff Console" }] }),
  component: StaffLeaveRequests,
});

function StaffLeaveRequests() {
  const applications = useLeaveApplications();
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const decide = (application: LeaveApplication, approved: boolean) => {
    setError("");
    try {
      const reason = rejectionReasons[application.id]?.trim();
      if (!approved && !reason) {
        setError(`Add a rejection reason for ${application.id}.`);
        return;
      }
      updateLeaveApplication(
        application.id,
        approved ? "staff_approved" : "staff_rejected",
        reason,
      );
      setMessage(
        approved
          ? `${application.id}: leave granted.`
          : `${application.id}: staff rejection recorded.`,
      );
      window.setTimeout(() => setMessage(""), 3000);
    } catch (decisionError) {
      setError(
        decisionError instanceof Error ? decisionError.message : "Could not save the decision.",
      );
    }
  };

  const reviewable = applications.filter((application) => application.status === "parent_approved");
  const closed = applications.filter((application) => application.status !== "parent_approved");

  return (
    <div className="min-h-screen">
      <TopBar />
      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        <section className="sm-rise relative overflow-hidden rounded-[2rem] bg-ink p-5 text-ink-foreground shadow-[0_28px_60px_rgba(38,26,20,0.22)] sm:p-6">
          <Label>Staff console</Label>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            Student Leave Requests
          </h1>
          <p className="mt-2 text-sm text-ink-foreground/65">
            Only parent-approved requests appear in the final approval queue.
          </p>
        </section>
        {message && (
          <p className="rounded-xl bg-leaf-soft px-3 py-2 text-sm text-leaf">{message}</p>
        )}
        {error && (
          <p className="rounded-xl bg-tomato-soft px-3 py-2 text-sm text-tomato">{error}</p>
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Parent approved</Label>
              <h2 className="mt-1 font-display text-2xl font-bold">Waiting for staff approval</h2>
            </div>
            <span className="rounded-full bg-amber-soft px-3 py-1.5 text-xs font-semibold">
              {reviewable.length} pending
            </span>
          </div>
          {reviewable.length === 0 ? (
            <Card>
              <p className="text-sm text-muted-foreground">
                No parent-approved leave requests are waiting for staff.
              </p>
            </Card>
          ) : (
            reviewable.map((application) => (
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
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  <Detail label="Student roll number" value={application.rollNumber} />
                  <Detail label="Parent WhatsApp" value={application.parentPhone} />
                  <Detail
                    label="Reason"
                    value={
                      application.reason === "Other"
                        ? (application.otherReason ?? "Other")
                        : application.reason
                    }
                  />
                  <Detail
                    label="Leaving"
                    value={new Date(application.leavingAt).toLocaleString()}
                  />
                  <Detail
                    label="Expected return"
                    value={new Date(application.returningAt).toLocaleString()}
                  />
                  <Detail
                    label="Parent approval"
                    value={new Date(
                      application.history.find((entry) => entry.status === "parent_approved")?.at ??
                        application.createdAt,
                    ).toLocaleString()}
                  />
                </div>
                {application.remarks && (
                  <p className="mt-3 rounded-xl bg-soft p-3 text-sm">{application.remarks}</p>
                )}
                <label className="mt-4 block">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Rejection reason (required to reject)
                  </span>
                  <textarea
                    value={rejectionReasons[application.id] ?? ""}
                    onChange={(event) =>
                      setRejectionReasons((current) => ({
                        ...current,
                        [application.id]: event.target.value,
                      }))
                    }
                    maxLength={500}
                    rows={2}
                    className="mt-2 w-full resize-y rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                </label>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    onClick={() => decide(application, true)}
                    className="rounded-xl bg-leaf px-4 py-2.5 text-sm font-bold text-white"
                  >
                    APPROVE LEAVE
                  </button>
                  <button
                    onClick={() => decide(application, false)}
                    className="rounded-xl bg-tomato px-4 py-2.5 text-sm font-bold text-white"
                  >
                    REJECT LEAVE
                  </button>
                </div>
              </Card>
            ))
          )}
        </section>

        <section className="space-y-3">
          <div>
            <Label>Request history</Label>
            <h2 className="mt-1 font-display text-xl font-bold">All applications</h2>
          </div>
          {closed.length === 0 ? (
            <Card>
              <p className="text-sm text-muted-foreground">No other requests yet.</p>
            </Card>
          ) : (
            closed.map((application) => (
              <Card key={application.id} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold">{application.id}</p>
                    <p className="mt-1 text-sm">
                      {application.rollNumber} ·{" "}
                      {application.reason === "Other"
                        ? application.otherReason
                        : application.reason}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${leaveStatusClass(application.status)}`}
                  >
                    {LEAVE_STATUS_LABEL[application.status]}
                  </span>
                </div>
              </Card>
            ))
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-soft p-3">
      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-medium">{value}</p>
    </div>
  );
}
