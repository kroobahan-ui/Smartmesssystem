import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Card, Footer, Label, TopBar } from "@/components/mess/ui";
import {
  complaintStatusClass,
  complaintStatusLabel,
  getComplaintById,
  readCompressedImage,
  submitComplaint,
  type HostelComplaint,
} from "@/lib/complaint-store";

export const Route = createFileRoute("/complaints")({
  head: () => ({ meta: [{ title: "Anonymous Hostel Complaints — Smart Mess System" }] }),
  component: ComplaintPage,
});

const BLOCKS = ["Block A", "Block B", "Block C", "Block D", "Block E"];
const FLOORS = ["Ground", "1st Floor", "2nd Floor", "3rd Floor", "4th Floor", "5th Floor"];
const LOCATIONS = [
  "Bathroom",
  "Room",
  "Corridor",
  "Water Area",
  "Staircase",
  "Common Area",
  "Other",
];
const CATEGORIES = [
  "Water Leakage",
  "Electricity Problem",
  "Cleaning",
  "Plumbing",
  "Maintenance",
  "Other",
];

function ComplaintPage() {
  const [activeTab, setActiveTab] = useState<"submit" | "track">("submit");
  const [block, setBlock] = useState("");
  const [floor, setFloor] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [problemPhoto, setProblemPhoto] = useState<string>();
  const [photoName, setPhotoName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successId, setSuccessId] = useState("");
  const [trackId, setTrackId] = useState("");
  const [tracked, setTracked] = useState<HostelComplaint | null>(null);
  const [trackingError, setTrackingError] = useState("");

  useEffect(() => {
    const storedId = localStorage.getItem("smartmess.lastComplaintId");
    if (storedId) setTrackId(storedId);
  }, []);

  const handlePhoto = async (file?: File) => {
    if (!file) return;
    setError("");
    try {
      setProblemPhoto(await readCompressedImage(file));
      setPhotoName(file.name);
    } catch (photoError) {
      setError(photoError instanceof Error ? photoError.message : "Could not upload photo.");
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccessId("");
    if (!block || !floor || !location || !category) {
      setError("Please select the block, floor, location and category.");
      return;
    }
    if (description.trim().length < 10) {
      setError("Please describe the problem in at least 10 characters.");
      return;
    }
    setSubmitting(true);
    try {
      const complaint = await submitComplaint({
        block,
        floor,
        location,
        category,
        description: description.trim(),
        problemPhoto,
      });
      setSuccessId(complaint.id);
      localStorage.setItem("smartmess.lastComplaintId", complaint.id);
      setBlock("");
      setFloor("");
      setLocation("");
      setCategory("");
      setDescription("");
      setProblemPhoto(undefined);
      setPhotoName("");
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Could not submit the complaint.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (event: FormEvent) => {
    event.preventDefault();
    setTrackingError("");
    setTracked(null);
    if (!trackId.trim()) {
      setTrackingError("Enter a complaint ID to track it.");
      return;
    }
    const complaint = await getComplaintById(trackId.trim());
    if (!complaint) {
      setTrackingError("No complaint found for this ID.");
      return;
    }
    setTracked(complaint);
  };

  return (
    <div className="min-h-screen">
      <TopBar />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <div className="sm-rise relative overflow-hidden rounded-[2rem] bg-ink p-5 text-ink-foreground shadow-[0_28px_60px_rgba(38,26,20,0.22)] sm:p-6">
          <div className="pointer-events-none absolute -right-10 -top-8 size-40 rounded-full bg-tomato/20 blur-2xl" />
          <Label>Student services</Label>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            Anonymous Hostel Complaints
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-foreground/65">
            Report a hostel problem privately. No name or roll number is collected.
          </p>
        </div>

        <div className="panel-3d mt-5 flex w-full rounded-full p-1 text-sm font-semibold sm:w-[360px]">
          {(["submit", "track"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 rounded-full px-4 py-2 transition-all ${activeTab === tab ? "bg-ink text-ink-foreground" : "text-muted-foreground"}`}
            >
              {tab === "submit" ? "Submit complaint" : "Track complaint"}
            </button>
          ))}
        </div>

        {activeTab === "submit" ? (
          <Card className="mt-5">
            {successId && (
              <div className="mb-5 rounded-2xl bg-leaf-soft p-4 text-leaf">
                <p className="font-semibold">Complaint submitted successfully</p>
                <p className="mt-1 text-sm">
                  Your complaint ID is <span className="font-mono font-bold">{successId}</span>
                </p>
                <button
                  onClick={() => {
                    setTrackId(successId);
                    setActiveTab("track");
                  }}
                  className="mt-3 text-sm font-semibold underline underline-offset-4"
                >
                  Track this complaint
                </button>
              </div>
            )}
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label="Hostel block"
                value={block}
                onChange={setBlock}
                options={BLOCKS}
              />
              <SelectField
                label="Floor number"
                value={floor}
                onChange={setFloor}
                options={FLOORS}
              />
              <SelectField
                label="Location"
                value={location}
                onChange={setLocation}
                options={LOCATIONS}
              />
              <SelectField
                label="Complaint category"
                value={category}
                onChange={setCategory}
                options={CATEGORIES}
              />
              <label className="sm:col-span-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  Problem description
                </span>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  maxLength={2000}
                  rows={5}
                  placeholder="Describe the issue and its location..."
                  className="mt-2 w-full resize-none rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                <span className="mt-1 block text-right font-mono text-[10px] text-muted-foreground">
                  {description.length}/2000
                </span>
              </label>
              <label className="sm:col-span-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  Problem photo (optional)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => void handlePhoto(event.target.files?.[0])}
                  className="mt-2 block w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-soft file:px-3 file:py-2 file:text-xs file:font-semibold"
                />
                {photoName && (
                  <p className="mt-2 text-xs text-muted-foreground">Selected: {photoName}</p>
                )}
              </label>
              {error && (
                <p className="sm:col-span-2 rounded-xl bg-tomato-soft px-3 py-2 text-sm text-tomato">
                  {error}
                </p>
              )}
              <button
                disabled={submitting}
                type="submit"
                className="btn-primary-3d sm:col-span-2 rounded-2xl px-5 py-3.5 font-semibold text-primary-foreground disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit complaint anonymously"}
              </button>
            </form>
          </Card>
        ) : (
          <div className="mt-5 space-y-5">
            <Card>
              <form onSubmit={handleTrack} className="flex flex-col gap-3 sm:flex-row">
                <div className="flex-1">
                  <Label>Complaint ID</Label>
                  <input
                    value={trackId}
                    onChange={(event) => setTrackId(event.target.value.toUpperCase())}
                    placeholder="HC-20261220-ABC123"
                    className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3 font-mono text-sm uppercase outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary-3d self-end rounded-2xl px-5 py-3 font-semibold text-primary-foreground"
                >
                  Track status
                </button>
              </form>
              {trackingError && (
                <p className="mt-3 rounded-xl bg-tomato-soft px-3 py-2 text-sm text-tomato">
                  {trackingError}
                </p>
              )}
            </Card>
            {tracked && (
              <Card>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Label>Complaint</Label>
                    <p className="mt-1 font-mono text-lg font-bold">{tracked.id}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${complaintStatusClass(tracked.status)}`}
                  >
                    {complaintStatusLabel(tracked.status)}
                  </span>
                </div>
                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <Info label="Hostel" value={`${tracked.block} · ${tracked.floor}`} />
                  <Info label="Location" value={tracked.location} />
                  <Info label="Category" value={tracked.category} />
                  <Info label="Submitted" value={new Date(tracked.createdAt).toLocaleString()} />
                </div>
                <div className="mt-4 rounded-2xl bg-soft p-4">
                  <Label>Description</Label>
                  <p className="mt-2 text-sm leading-6">{tracked.description}</p>
                </div>
                {tracked.problemPhoto && (
                  <ComplaintImage label="Problem photo" src={tracked.problemPhoto} />
                )}
                {tracked.status === "resolved" && (
                  <div className="mt-5 border-t border-border pt-5">
                    <Label>Resolution details</Label>
                    {tracked.resolutionDescription && (
                      <p className="mt-2 text-sm leading-6">{tracked.resolutionDescription}</p>
                    )}
                    {tracked.completionPhoto && (
                      <ComplaintImage label="Completion photo" src={tracked.completionPhoto} />
                    )}
                    {tracked.resolvedAt && (
                      <p className="mt-3 font-mono text-[11px] text-muted-foreground">
                        Resolved {new Date(tracked.resolvedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                )}
              </Card>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label>
      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-soft p-3">
      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}

function ComplaintImage({ label, src }: { label: string; src: string }) {
  return (
    <div className="mt-4">
      <Label>{label}</Label>
      <img src={src} alt={label} className="mt-2 max-h-80 w-full rounded-2xl object-cover" />
    </div>
  );
}
