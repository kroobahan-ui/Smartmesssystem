import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  availabilitySummary,
  crowdLevel,
  currentMealKey,
  resetDemo,
  sendAlert,
  setItemServings,
  setItemStatus,
  setQueueSize,
  STATUS_LABEL,
  useMessState,
  waitMinutes,
  type ItemStatus,
  type MealKey,
} from "@/lib/mess-store";
import { Card, Footer, Label, Meter, StatusChip, TONE_DOT, TopBar } from "@/components/mess/ui";
import { getDayMenu, weekdayFromDate } from "@/lib/weekly-menu";

export const Route = createFileRoute("/staff")({
  head: () => ({
    meta: [
      { title: "Staff Console — Smart Mess System" },
      {
        name: "description",
        content:
          "Mess staff console to update food status, servings left, queue size and to push alerts to students.",
      },
      { property: "og:title", content: "Staff Console — Smart Mess System" },
      {
        property: "og:description",
        content: "Update counters, servings and queue size; students see it instantly.",
      },
    ],
  }),
  component: StaffDashboard,
});

const MEAL_ORDER: MealKey[] = ["breakfast", "lunch", "dinner"];
const STATUSES: ItemStatus[] = ["preparing", "ready", "low", "finished"];

function StaffDashboard() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const state = useMessState();
  const [activeMeal, setActiveMeal] = useState<MealKey>("lunch");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => setActiveMeal(currentMealKey()), []);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  if (pathname.startsWith("/staff/complaints") || pathname.startsWith("/staff/leaves")) {
    return <Outlet />;
  }

  const meal = state.meals[activeMeal];
  const summary = availabilitySummary(meal);
  const crowd = crowdLevel(state.queueSize);
  const wait = waitMinutes(state.queueSize);

  const broadcast = (title: string, detail: string, tone: "good" | "warn" | "bad" | "info") => {
    sendAlert(activeMeal, title, detail, tone);
    setToast(`Alert sent: ${title}`);
  };

  return (
    <div className="min-h-screen">
      <TopBar />

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 py-6 sm:px-6 lg:grid-cols-3">
        <section className="space-y-5 lg:col-span-2">
          <div className="sm-rise relative overflow-hidden rounded-[2rem] bg-ink p-5 text-ink-foreground shadow-[0_28px_60px_rgba(38,26,20,0.22)] sm:p-6">
            <div className="pointer-events-none absolute -right-10 -top-8 size-40 rounded-full bg-amber/18 blur-2xl" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/10 to-transparent" />
            <Label>Staff console</Label>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {meal.label} counter
            </h1>
            <p className="mt-2 font-mono text-xs text-ink-foreground/60">
              {meal.window} · {summary.counts.ready} ready · ~{summary.servings} servings left
            </p>
          </div>

          <div className="panel-3d flex w-full rounded-full p-1 text-sm font-semibold sm:w-auto sm:self-start">
            {MEAL_ORDER.map((key) => (
              <button
                key={key}
                onClick={() => setActiveMeal(key)}
                className={`flex-1 rounded-full px-4 py-1.5 transition-all sm:flex-none ${
                  activeMeal === key
                    ? "bg-ink text-ink-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_8px_16px_rgba(22,18,15,0.18)]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {state.meals[key].label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {meal.items.map((it, i) => (
              <Card key={it.id} delay={40 + i * 40} className="p-4">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-lg">
                      {it.emoji}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg font-bold tracking-tight">
                        {it.name}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">{it.note}</p>
                    </div>
                  </div>
                  <StatusChip status={it.status} />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => setItemStatus(activeMeal, it.id, s)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        it.status === s
                          ? "bg-ink text-ink-foreground"
                          : "bg-soft text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {STATUS_LABEL[s]}
                    </button>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-muted-foreground">servings left</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setItemServings(activeMeal, it.id, it.servings - 5)}
                      className="size-8 rounded-lg bg-soft font-semibold text-muted-foreground transition-colors hover:text-foreground"
                      aria-label={`Decrease ${it.name} servings`}
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={it.servings}
                      onChange={(e) => setItemServings(activeMeal, it.id, Number(e.target.value))}
                      className="w-20 rounded-lg border border-input bg-background px-2 py-1.5 text-center font-mono text-sm outline-none focus:ring-2 focus:ring-ring"
                    />
                    <button
                      onClick={() => setItemServings(activeMeal, it.id, it.servings + 5)}
                      className="size-8 rounded-lg bg-soft font-semibold text-muted-foreground transition-colors hover:text-foreground"
                      aria-label={`Increase ${it.name} servings`}
                    >
                      +
                    </button>
                  </div>
                </div>
                <Meter value={it.servings} max={it.capacity} status={it.status} />
              </Card>
            ))}
          </div>
        </section>

        <aside className="space-y-5">
          <Card delay={60}>
            <Label>Queue control</Label>
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={() => setQueueSize(state.queueSize - 1)}
                className="size-10 rounded-xl bg-soft text-lg font-semibold text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Decrease queue size"
              >
                −
              </button>
              <input
                type="number"
                value={state.queueSize}
                onChange={(e) => setQueueSize(Number(e.target.value))}
                className="w-full rounded-xl border border-input bg-background px-3 py-2 text-center font-display text-2xl font-bold outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                onClick={() => setQueueSize(state.queueSize + 1)}
                className="size-10 rounded-xl bg-soft text-lg font-semibold text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Increase queue size"
              >
                +
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-soft p-3">
                <div className="font-display text-2xl font-bold">
                  ~{wait}
                  <span className="text-base">min</span>
                </div>
                <div className="font-mono text-[11px] text-muted-foreground">auto wait time</div>
              </div>
              <div className="rounded-xl bg-soft p-3">
                <div className="font-display text-2xl font-bold">{crowd.label}</div>
                <div className="font-mono text-[11px] text-muted-foreground">crowd level</div>
              </div>
            </div>
            <p className="mt-2 font-mono text-[11px] text-muted-foreground">
              based on ~25 seconds per student
            </p>
          </Card>

          <Card delay={120}>
            <Label>Send alert to students</Label>
            <div className="mt-3 grid gap-2">
              <button
                onClick={() =>
                  broadcast(`${meal.label} is ready`, "Counter is open, come over", "good")
                }
                className="rounded-xl bg-leaf px-3 py-2.5 text-sm font-semibold text-ink-foreground transition-opacity hover:opacity-90"
              >
                {meal.label} is ready
              </button>
              <button
                onClick={() => broadcast("Food is running low", "Limited servings left", "warn")}
                className="rounded-xl bg-amber px-3 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
              >
                Food is running low
              </button>
              <button
                onClick={() =>
                  broadcast("Food is finished", `${meal.label} service has ended`, "bad")
                }
                className="rounded-xl bg-tomato px-3 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Food is finished
              </button>
              <button
                onClick={() =>
                  broadcast(
                    "Queue is short right now",
                    `Only ${state.queueSize} students waiting`,
                    "info",
                  )
                }
                className="rounded-xl bg-soft px-3 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-border"
              >
                Queue is short now
              </button>
            </div>
          </Card>

          <Card delay={180}>
            <div className="flex items-center justify-between">
              <Label>Today's menu</Label>
              <span className="font-mono text-[11px] text-muted-foreground">
                {getDayMenu(weekdayFromDate()).label}
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {getDayMenu(weekdayFromDate()).meals.map((meal) => (
                <div key={meal.key}>
                  <p className="font-display text-sm font-bold">
                    {meal.label}{" "}
                    <span className="font-mono text-[11px] font-normal text-muted-foreground">
                      {meal.time}
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {meal.dishes.map((item) => item.name).join(" · ")}
                  </p>
                </div>
              ))}
            </div>
            <Link
              to="/menu"
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-soft px-3 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              Open weekly menu
            </Link>
          </Card>

          <Card delay={220}>
            <Label>Recent alerts</Label>
            <ul className="mt-3 space-y-2.5">
              {state.alerts.slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-start gap-2.5">
                  <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${TONE_DOT[a.tone]}`} />
                  <div className="min-w-0 text-sm">
                    <p className="font-medium">{a.title}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">{a.time}</p>
                  </div>
                </li>
              ))}
            </ul>
            <button
              onClick={() => {
                resetDemo();
                setToast("Demo data reset");
              }}
              className="mt-4 w-full rounded-xl bg-soft px-3 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              Reset demo data
            </button>
          </Card>
        </aside>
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
