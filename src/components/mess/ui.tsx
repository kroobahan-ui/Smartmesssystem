import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { STATUS_LABEL, type ItemStatus, type AlertTone } from "@/lib/mess-store";

const STATUS_CLASS: Record<ItemStatus, string> = {
  ready: "bg-leaf-soft text-leaf",
  low: "bg-tomato-soft text-tomato",
  preparing: "bg-amber-soft text-ink",
  finished: "bg-soft text-muted-foreground",
};

const STATUS_DOT: Record<ItemStatus, string> = {
  ready: "bg-leaf",
  low: "bg-tomato",
  preparing: "bg-amber",
  finished: "bg-muted-foreground",
};

export const STATUS_FILL: Record<ItemStatus, string> = {
  ready: "bg-leaf",
  low: "bg-tomato",
  preparing: "bg-amber",
  finished: "bg-muted-foreground",
};

export function StatusChip({ status, animate }: { status: ItemStatus; animate?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_CLASS[status]}`}
    >
      <span
        className={`size-1.5 shrink-0 rounded-full ${STATUS_DOT[status]} ${
          animate && (status === "preparing" || status === "low") ? "sm-blink" : ""
        }`}
      />
      {STATUS_LABEL[status]}
    </span>
  );
}

export const TONE_DOT: Record<AlertTone, string> = {
  good: "bg-leaf",
  warn: "bg-amber",
  bad: "bg-tomato",
  info: "bg-muted-foreground",
};

const FOOD_PHOTOS: Record<string, string> = {
  b1: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85",
  b2: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=900&q=85",
  b3: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85",
  b4: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85",
  l1: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=85",
  l2: "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=900&q=85",
  l3: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85",
  l4: "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=900&q=85",
  l5: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85",
  l6: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85",
  d1: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85",
  d2: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=85",
  d3: "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=900&q=85",
  d4: "https://images.unsplash.com/photo-1605196560544-3c2f9a7e5b9b?auto=format&fit=crop&w=900&q=85",
};

export function FoodPhoto({
  id,
  name,
  className = "",
}: {
  id: string;
  name: string;
  className?: string;
}) {
  return (
    <div className={`food-photo overflow-hidden rounded-2xl ${className}`}>
      <img src={FOOD_PHOTOS[id]} alt={name} className="h-full w-full object-cover" loading="lazy" />
    </div>
  );
}

export function Card({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div
      className={`card-3d sm-rise rounded-2xl p-5 ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return (
    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
      {children}
    </span>
  );
}

export function Meter({ value, max, status }: { value: number; max: number; status: ItemStatus }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-soft">
      <div
        className={`sm-bar h-full rounded-full ${STATUS_FILL[status]}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function navClass(active: boolean) {
  return `rounded-full px-3 py-1.5 transition-all ${
    active
      ? "bg-ink text-ink-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_8px_16px_rgba(22,18,15,0.18)]"
      : "text-muted-foreground hover:text-foreground"
  }`;
}

export function TopBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isStaff = pathname.startsWith("/staff");
  const isMenu = pathname.startsWith("/menu");
  const isComplaints = pathname === "/complaints" || pathname.startsWith("/staff/complaints");
  const isLeave = pathname === "/leave" || pathname.startsWith("/staff/leaves");

  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/80 shadow-[0_14px_30px_rgba(52,37,27,0.1)] backdrop-blur-xl">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <span className="logo-3d grid size-10 shrink-0 place-items-center rounded-2xl font-mono text-[11px] font-bold tracking-[-0.08em] text-primary-foreground">
            <>
              <span className="logo-letter-red">S</span>
              <span className="logo-letter-center">M</span>
              <span className="logo-letter-red">S</span>
            </>
          </span>
          <span className="min-w-0 leading-none">
            <span className="block truncate font-display text-lg font-bold tracking-tight">
              Smart Mess System
            </span>
            <span className="block font-mono text-[10px] tracking-wide text-muted-foreground">
              HOSTEL 3 · COUNTER
            </span>
          </span>
        </Link>
        <nav className="panel-3d flex max-w-[58vw] shrink-0 overflow-x-auto rounded-full p-1 text-xs font-semibold sm:max-w-none sm:text-sm">
          <Link to="/" className={navClass(!isStaff && !isMenu && !isComplaints && !isLeave)}>
            Student
          </Link>
          {isStaff ? (
            <>
              <Link
                to="/staff/complaints"
                className={navClass(pathname.startsWith("/staff/complaints"))}
              >
                Hostel Complaints
              </Link>
              <Link to="/staff/leaves" className={navClass(pathname.startsWith("/staff/leaves"))}>
                Leave Requests
              </Link>
            </>
          ) : (
            <>
              <Link to="/complaints" className={navClass(isComplaints)}>
                Complaints
              </Link>
              <Link to="/leave" className={navClass(isLeave)}>
                HMS Leave
              </Link>
            </>
          )}
          <Link to="/menu" className={navClass(isMenu)}>
            Weekly Mess Menu
          </Link>
          <Link
            to="/staff"
            className={navClass(isStaff && !pathname.startsWith("/staff/complaints"))}
          >
            Staff
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-4 pb-8 pt-2 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
        <span>Smart Mess System · Hostel 3 counter</span>
        <span>Data stored on this device · prototype</span>
      </div>
    </footer>
  );
}
