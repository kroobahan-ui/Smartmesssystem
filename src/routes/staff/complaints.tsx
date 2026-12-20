import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, type ReactNode } from "react";
import { Card, Footer, Label, TopBar } from "@/components/mess/ui";
import {
  complaintStatusClass,
  complaintStatusLabel,
  readCompressedImage,
  updateComplaint,
  useComplaints,
  type ComplaintStatus,
  type HostelComplaint,
} from "@/lib/complaint-store";

export const Route = createFileRoute("/staff/complaints")({
  head: () => ({ meta: [{ title: "Hostel Complaints — Staff Console" }] }),
  component: StaffComplaints,
});

function StaffComplaints() {
  const complaints = useComplaints();
  const [filter, setFilter] = useState<"all" | ComplaintStatus>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resolution, setResolution] = useState("");
  const [completionPhoto, setCompletionPhoto] = useState<string>();
  const [photoName, setPhotoName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  const filtered = useMemo(
    () => complaints.filter((complaint) => filter === "all" || complaint.status === filter),
    [complaints, filter],
  );
  const counts = useMemo(
    () => ({
      pending: complaints.filter((item) => item.status === "pending").length,
      in_progress: complaints.filter((item) => item.status === "in_progress").length,
      resolved: complaints.filter((item) => item.status === "resolved").length,
    }),
    [complaints],
  );
  const selected = complaints.find((complaint) => complaint.id === selectedId) ?? null;

  const openComplaint = (complaint: HostelComplaint) => {
    setSelectedId(complaint.id);
    setResolution(complaint.resolutionDescription ?? "");
    setCompletionPhoto(complaint.completionPhoto);
    setPhotoName(complaint.completionPhoto ? "Existing completion photo" : "");
    setError("");
  };

  const saveStatus = async (status: ComplaintStatus) => {
    if (!selected) return;
    setError("");
    if (status === "resolved" && resolution.trim().length < 5) {
      setError("Add a short resolution description before resolving.");
      return;
    }
    setSaving(true);
    try {
      await updateComplaint(selected.id, {
        status,
        resolutionDescription:
          status === "resolved" ? resolution.trim() : selected.resolutionDescription,
        completionPhoto: status === "resolved" ? completionPhoto : selected.completionPhoto,
      });
      setToast(status === "resolved" ? "Complaint resolved" : "Complaint status updated");
      window.setTimeout(() => setToast(""), 2600);
      if (status !== "resolved") setSelectedId(null);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update complaint.");
    } finally {
      setSaving(false);
    }
  };

  const handlePhoto = async (file?: File) => {
    if (!file) return;
    setError("");
    try {
      setCompletionPhoto(await readCompressedImage(file));
      setPhotoName(file.name);
    } catch (photoError) {
      setError(photoError instanceof Error ? photoError.message : "Could not upload photo.");
    }
  };

  return (
    <div className="min-h-screen">
      <TopBar />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="sm-rise relative overflow-hidden rounded-[2rem] bg-ink p-5 text-ink-foreground shadow-[0_28px_60px_rgba(38,26,20,0.22)] sm:p-6">
          <div className="pointer-events-none absolute -right-10 -top-8 size-40 rounded-full bg-tomato/20 blur-2xl" />
          <Label>Staff console</Label>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            Hostel complaint management
          </h1>
          <p className="mt-2 text-sm text-ink-foreground/65">
            Review and resolve anonymous student reports.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <SummaryCard
            label="Pending"
            value={counts.pending}
            tone="tomato"
            active={filter === "pending"}
            onClick={() => setFilter("pending")}
          />
          <SummaryCard
            label="In progress"
            value={counts.in_progress}
            tone="amber"
            active={filter === "in_progress"}
            onClick={() => setFilter("in_progress")}
          />
          <SummaryCard
            label="Resolved"
            value={counts.resolved}
            tone="leaf"
            active={filter === "resolved"}
            onClick={() => setFilter("resolved")}
          />
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,.95fr)]">
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>All complaints</Label>
              <button
                onClick={() => setFilter("all")}
                className="text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                Show all
              </button>
            </div>
            {filtered.length === 0 ? (
              <Card>
                <p className="text-sm text-muted-foreground">No complaints match this filter.</p>
              </Card>
            ) : (
              filtered.map((complaint) => (
                <button
                  key={complaint.id}
                  onClick={() => openComplaint(complaint)}
                  className={`card-3d sm-rise w-full rounded-2xl p-4 text-left transition-transform hover:-translate-y-0.5 ${selectedId === complaint.id ? "ring-2 ring-tomato" : ""}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold">{complaint.id}</p>
                      <p className="mt-1 font-display text-lg font-bold">{complaint.category}</p>
                      <p className="mt-1 truncate text-sm text-muted-foreground">
                        {complaint.block} · {complaint.floor} · {complaint.location}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${complaintStatusClass(complaint.status)}`}
                    >
                      {complaintStatusLabel(complaint.status)}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm leading-5">{complaint.description}</p>
                  <p className="mt-3 font-mono text-[10px] text-muted-foreground">
                    {new Date(complaint.createdAt).toLocaleString()}
                  </p>
                </button>
              ))
            )}
          </section>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            {selected ? (
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Label>Complaint details</Label>
                    <p className="mt-1 font-mono text-sm font-bold">{selected.id}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${complaintStatusClass(selected.status)}`}
                  >
                    {complaintStatusLabel(selected.status)}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                  <Detail label="Block" value={selected.block} />
                  <Detail label="Floor" value={selected.floor} />
                  <Detail label="Location" value={selected.location} />
                  <Detail label="Category" value={selected.category} />
                </div>
                <div className="mt-3 rounded-2xl bg-soft p-4">
                  <Label>Description</Label>
                  <p className="mt-2 text-sm leading-6">{selected.description}</p>
                </div>
                {selected.problemPhoto && (
                  <ComplaintImage label="Problem photo" src={selected.problemPhoto} />
                )}
                <p className="mt-3 font-mono text-[10px] text-muted-foreground">
                  Submitted {new Date(selected.createdAt).toLocaleString()}
                </p>

                <div className="mt-5 border-t border-border pt-5">
                  <Label>Resolution update</Label>
                  <textarea
                    value={resolution}
                    onChange={(event) => setResolution(event.target.value)}
                    maxLength={1000}
                    rows={4}
                    placeholder="Briefly describe the work completed..."
                    className="mt-2 w-full resize-none rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                  <label className="mt-3 block">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      Completion photo
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => void handlePhoto(event.target.files?.[0])}
                      className="mt-2 block w-full rounded-2xl border border-input bg-background px-3 py-2 text-xs file:mr-2 file:rounded-xl file:border-0 file:bg-soft file:px-3 file:py-2 file:font-semibold"
                    />
                    {photoName && (
                      <p className="mt-2 truncate text-xs text-muted-foreground">{photoName}</p>
                    )}
                  </label>
                  {completionPhoto && (
                    <img
                      src={completionPhoto}
                      alt="Completion preview"
                      className="mt-3 max-h-48 w-full rounded-2xl object-cover"
                    />
                  )}
                  {error && (
                    <p className="mt-3 rounded-xl bg-tomato-soft px-3 py-2 text-sm text-tomato">
                      {error}
                    </p>
                  )}
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <StatusButton
                      status="pending"
                      active={selected.status === "pending"}
                      onClick={() => void saveStatus("pending")}
                      disabled={saving}
                    >
                      Pending
                    </StatusButton>
                    <StatusButton
                      status="in_progress"
                      active={selected.status === "in_progress"}
                      onClick={() => void saveStatus("in_progress")}
                      disabled={saving}
                    >
                      In Progress
                    </StatusButton>
                    <StatusButton
                      status="resolved"
                      active={selected.status === "resolved"}
                      onClick={() => void saveStatus("resolved")}
                      disabled={saving}
                    >
                      Resolved
                    </StatusButton>
                  </div>
                </div>
              </Card>
            ) : (
              <Card>
                <Label>No complaint selected</Label>
                <p className="mt-2 text-sm text-muted-foreground">
                  Select a complaint to update its status or resolution details.
                </p>
              </Card>
            )}
          </aside>
        </div>
      </main>
      {toast && (
        <div className="sm-slide-in fixed bottom-5 left-1/2 z-30 -translate-x-1/2 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-ink-foreground shadow-lg">
          {toast}
        </div>
      )}
      <Footer />
    </div>
  );
}

function SummaryCard({
  label,
  value,
  tone,
  active,
  onClick,
}: {
  label: string;
  value: number;
  tone: "tomato" | "amber" | "leaf";
  active: boolean;
  onClick: () => void;
}) {
  const tones = {
    tomato: "bg-tomato-soft text-tomato",
    amber: "bg-amber-soft text-ink",
    leaf: "bg-leaf-soft text-leaf",
  };
  return (
    <button
      onClick={onClick}
      className={`rounded-2xl p-3 text-left transition-all sm:p-4 ${active ? "card-3d ring-2 ring-tomato" : "card-3d"}`}
    >
      <span
        className={`inline-flex size-9 items-center justify-center rounded-xl font-display text-lg font-bold ${tones[tone]}`}
      >
        {value}
      </span>
      <p className="mt-2 text-xs font-semibold text-muted-foreground sm:text-sm">{label}</p>
    </button>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-soft p-3">
      <p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 truncate font-medium">{value}</p>
    </div>
  );
}

function ComplaintImage({ label, src }: { label: string; src: string }) {
  return (
    <div className="mt-4">
      <Label>{label}</Label>
      <img src={src} alt={label} className="mt-2 max-h-72 w-full rounded-2xl object-cover" />
    </div>
  );
}

function StatusButton({
  status,
  active,
  onClick,
  disabled,
  children,
}: {
  status: ComplaintStatus;
  active: boolean;
  onClick: () => void;
  disabled: boolean;
  children: ReactNode;
}) {
  const classes =
    status === "resolved"
      ? "bg-leaf text-white"
      : status === "in_progress"
        ? "bg-amber text-ink"
        : "bg-tomato text-white";
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rounded-xl px-2 py-2.5 text-xs font-semibold disabled:opacity-60 ${active ? `${classes} ring-2 ring-offset-2 ring-offset-background` : "bg-soft text-muted-foreground"}`}
    >
      {children}
    </button>
  );
}
