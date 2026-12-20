import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  availabilitySummary,
  crowdLevel,
  currentMealKey,
  joinQueue,
  leaveQueue,
  queuePositionForToken,
  submitReview,
  useMessState,
  waitMinutes,
  type MealKey,
} from "@/lib/mess-store";
import { getDayMenu, weekdayFromDate } from "@/lib/weekly-menu";
import {
  Card,
  FoodPhoto,
  Footer,
  Label,
  Meter,
  StatusChip,
  TONE_DOT,
  TopBar,
} from "@/components/mess/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Student Dashboard — Smart Mess System" },
      {
        name: "description",
        content:
          "See what is cooking, how many servings are left, the live queue size and your token number before you walk to the mess.",
      },
      { property: "og:title", content: "Student Dashboard — Smart Mess System" },
      {
        property: "og:description",
        content: "Live food status, queue length and digital tokens for hostel mess students.",
      },
    ],
  }),
  component: StudentDashboard,
});

const MEAL_ORDER: MealKey[] = ["breakfast", "lunch", "dinner"];
const REVIEW_EMOJIS = ["😞", "😐", "🙂", "😋", "🤩"];

function StudentDashboard() {
  const state = useMessState();
  const [activeMeal, setActiveMeal] = useState<MealKey>("lunch");
  const [clock, setClock] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewNote, setReviewNote] = useState("");
  const [queueWelcome, setQueueWelcome] = useState(false);

  useEffect(() => {
    setActiveMeal(currentMealKey());
    const tick = () =>
      setClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);

  const meal = state.meals[activeMeal];
  const live = activeMeal === currentMealKey();
  const crowd = crowdLevel(state.queueSize);
  const wait = waitMinutes(state.queueSize);
  const summary = availabilitySummary(meal);
  const token = state.myToken;
  const position = token ? queuePositionForToken(state.queueSize, token.joinedAtQueueSize) : 0;
  const myWait = token ? waitMinutes(position) : 0;
  const mealAlerts = state.alerts.filter((a) => a.meal === activeMeal);
  const todayMenu = getDayMenu(weekdayFromDate());
  const menuSlot = todayMenu.meals.find((slot) => slot.key === activeMeal);
  const menuItems = menuSlot?.dishes ?? [];
  const featuredDishes = menuItems.slice(0, 5);
  const featuredPhotoIds =
    activeMeal === "breakfast"
      ? ["b1", "b2", "b3", "b4", "b1"]
      : activeMeal === "lunch"
        ? ["l1", "l2", "l3", "l4", "l5"]
        : ["d1", "d2", "d3", "d4", "d1"];

  const handleLeaveQueue = () => {
    leaveQueue();
    setReviewRating(0);
    setReviewNote("");
    setReviewOpen(true);
  };

  const handleSubmitReview = () => {
    if (!reviewRating) return;
    submitReview(activeMeal, reviewRating, reviewNote);
    setReviewOpen(false);
  };

  const handleJoinQueue = () => {
    joinQueue();
    setQueueWelcome(true);
    window.setTimeout(() => setQueueWelcome(false), 1800);
  };

  return (
    <div className="min-h-screen">
      <TopBar />

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 py-6 sm:px-6 lg:grid-cols-3">
        <section className="space-y-5 lg:col-span-2">
          {/* Token hero */}
          <div className="sm-rise relative overflow-hidden rounded-[2rem] bg-ink p-5 text-ink-foreground shadow-[0_28px_60px_rgba(38,26,20,0.22)] sm:p-6">
            <div className="pointer-events-none absolute -right-16 -top-10 size-56 rounded-full bg-tomato/25 blur-2xl" />
            <div className="pointer-events-none absolute -right-4 bottom-0 size-28 rounded-full bg-amber/20 blur-xl" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/10 to-transparent" />
            <div className="food-floaters pointer-events-none absolute right-5 top-4 hidden md:flex">
              <FoodPhoto
                id={featuredPhotoIds[0]}
                name={featuredDishes[0]?.name ?? "Today's menu"}
                className="food-floater food-floater-one size-14 rounded-full"
              />
              <FoodPhoto
                id={featuredPhotoIds[1]}
                name={featuredDishes[1]?.name ?? "Today's menu"}
                className="food-floater food-floater-two size-16 rounded-full"
              />
              <FoodPhoto
                id={featuredPhotoIds[2]}
                name={featuredDishes[2]?.name ?? "Today's menu"}
                className="food-floater food-floater-three size-12 rounded-full"
              />
              <FoodPhoto
                id={featuredPhotoIds[3]}
                name={featuredDishes[3]?.name ?? "Today's menu"}
                className="food-floater food-floater-four size-10 rounded-full"
              />
              <FoodPhoto
                id={featuredPhotoIds[4]}
                name={featuredDishes[4]?.name ?? "Today's menu"}
                className="food-floater food-floater-five size-11 rounded-full"
              />
            </div>
            <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <Label>{token ? "Your token" : "Current meal"}</Label>
                <div className="mt-1 flex flex-wrap items-end gap-3">
                  <span className="font-display text-5xl font-bold leading-none sm:text-6xl">
                    {token ? `A-${String(token.number).padStart(3, "0")}` : meal.label}
                  </span>
                  <span className="mb-1 font-mono text-sm text-ink-foreground/70">
                    {token ? `position ${position} · ~${myWait} min` : `${meal.window} · ${clock}`}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-soft px-2.5 py-1 text-xs font-semibold text-ink">
                    <span
                      className={`size-1.5 rounded-full ${
                        crowd.label === "Low"
                          ? "bg-leaf"
                          : crowd.label === "Medium"
                            ? "bg-amber"
                            : "bg-tomato"
                      }`}
                    />
                    {crowd.label} crowd
                  </span>
                  <span className="font-mono text-xs text-ink-foreground/60">
                    {state.queueSize} in queue · ~{wait} min wait
                  </span>
                </div>
              </div>
              {token ? (
                <button
                  onClick={handleLeaveQueue}
                  className="btn-secondary-3d w-full rounded-2xl px-5 py-3.5 font-semibold text-foreground transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_28px_rgba(30,20,15,0.12)] sm:w-auto"
                >
                  Leave queue
                </button>
              ) : (
                <button
                  onClick={handleJoinQueue}
                  className="btn-primary-3d w-full rounded-2xl px-5 py-3.5 font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_28px_rgba(188,76,44,0.34)] active:translate-y-px sm:w-auto"
                >
                  Join Queue
                </button>
              )}
            </div>
          </div>

          {/* Meal tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="panel-3d flex w-full rounded-full p-1 text-sm font-semibold sm:w-auto">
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
            <span className="font-mono text-[11px] text-muted-foreground">
              {live ? "SERVING NOW" : "NOT SERVING"} · {meal.window}
            </span>
          </div>

          {/* Items */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {menuItems.map((dish, i) => {
              const statusItem = meal.items[i % meal.items.length];
              return (
                <Card
                  key={`${activeMeal}-${dish.name}-${i}`}
                  delay={40 + i * 50}
                  className="food-card overflow-hidden p-0"
                >
                  <FoodPhoto id={statusItem.id} name={dish.name} className="h-36 rounded-none" />
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-lg">
                          {statusItem.emoji}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-xl font-bold tracking-tight">
                            {dish.name}
                          </p>
                          <p className="truncate text-sm text-muted-foreground">
                            {dish.diet === "nonveg" ? "Non-Veg option" : "Today's menu"}
                          </p>
                        </div>
                      </div>
                      <StatusChip status={statusItem.status} animate />
                    </div>
                    <div className="mt-4 flex items-center justify-between font-mono text-xs text-muted-foreground">
                      <span>servings left</span>
                      <span className="font-medium text-foreground">{statusItem.servings}</span>
                    </div>
                    <Meter
                      value={statusItem.servings}
                      max={statusItem.capacity}
                      status={statusItem.status}
                    />
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Sidebar */}
        <aside className="space-y-5">
          <Card delay={60}>
            <div className="flex items-center justify-between">
              <Label>Queue</Label>
              <span className="font-mono text-[11px] text-muted-foreground">live</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-soft p-3">
                <div className="font-display text-3xl font-bold tracking-tight">
                  {state.queueSize}
                </div>
                <div className="font-mono text-[11px] text-muted-foreground">in line</div>
              </div>
              <div className="rounded-xl bg-soft p-3">
                <div className="font-display text-3xl font-bold tracking-tight">
                  ~{wait}
                  <span className="text-lg">min</span>
                </div>
                <div className="font-mono text-[11px] text-muted-foreground">est. wait</div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="font-mono text-[11px] text-muted-foreground">crowd</span>
              <div className="flex flex-1 gap-1">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`h-1.5 flex-1 rounded-full ${
                      step <= crowd.steps
                        ? crowd.steps === 1
                          ? "bg-leaf"
                          : crowd.steps === 2
                            ? "bg-amber"
                            : "bg-tomato"
                        : "bg-soft"
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono text-[11px] font-medium">{crowd.label}</span>
            </div>
          </Card>

          <Card delay={120}>
            <div className="flex items-center justify-between">
              <Label>Availability</Label>
              <span className="font-mono text-[11px] text-muted-foreground">{meal.label}</span>
            </div>
            <div className="mt-3 space-y-2 text-sm">
              <SummaryRow label="Ready to serve" value={summary.counts.ready} dot="bg-leaf" />
              <SummaryRow label="Preparing" value={summary.counts.preparing} dot="bg-amber" />
              <SummaryRow label="Running low" value={summary.counts.low} dot="bg-tomato" />
              <SummaryRow
                label="Finished"
                value={summary.counts.finished}
                dot="bg-muted-foreground"
              />
            </div>
            <p className="mt-3 font-mono text-[11px] text-muted-foreground">
              ~{summary.servings} total servings left
            </p>
          </Card>

          <Card delay={135}>
            <div className="flex items-center justify-between">
              <Label>Student services</Label>
              <span className="font-mono text-[11px] text-muted-foreground">HMS</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Apply for hostel leave and follow the parent-to-staff approval steps.
            </p>
            <Link
              to="/leave"
              className="btn-secondary-3d mt-4 inline-flex w-full items-center justify-center rounded-xl px-3 py-2.5 text-sm font-semibold"
            >
              Open HMS Leave Portal
            </Link>
          </Card>

          <Card delay={150}>
            <div className="flex items-center justify-between">
              <Label>Weekly menu</Label>
              <span className="font-mono text-[11px] text-muted-foreground">hostel 3</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              See every weekday grouped by early morning, breakfast, lunch, snacks and dinner.
            </p>
            <Link
              to="/menu"
              className="btn-secondary-3d mt-4 inline-flex w-full items-center justify-center rounded-xl px-3 py-2.5 text-sm font-semibold"
            >
              Open weekly menu
            </Link>
          </Card>

          <Card delay={180}>
            <div className="flex items-center justify-between">
              <Label>Alerts</Label>
              <span className="font-mono text-[11px] text-muted-foreground">
                {mealAlerts.length} total
              </span>
            </div>
            <ul className="mt-3 space-y-2.5">
              {mealAlerts.length === 0 && (
                <li className="text-sm text-muted-foreground">No alerts for this meal yet.</li>
              )}
              {mealAlerts.slice(0, 6).map((a, i) => (
                <li
                  key={a.id}
                  className="sm-slide-in flex items-start gap-2.5"
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${TONE_DOT[a.tone]}`} />
                  <div className="min-w-0 text-sm">
                    <p className="font-medium">{a.title}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {a.time} · {a.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </main>

      {reviewOpen && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/65 px-4 backdrop-blur-sm">
          <div className="card-3d w-full max-w-md p-6 shadow-[0_30px_90px_rgba(0,0,0,0.48)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Label>Quick feedback</Label>
                <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">
                  How was your meal?
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Your review helps the mess team improve.
                </p>
              </div>
              <button
                onClick={() => setReviewOpen(false)}
                className="rounded-full bg-soft px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                Skip
              </button>
            </div>
            <div className="mt-5 flex gap-2" aria-label="Meal rating">
              {REVIEW_EMOJIS.map((emoji, index) => {
                const rating = index + 1;
                return (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => setReviewRating(rating)}
                    aria-label={`${rating} out of 5: ${emoji}`}
                    className={`review-emoji grid size-11 place-items-center rounded-2xl text-2xl transition-all ${
                      rating <= reviewRating
                        ? "bg-amber text-ink shadow-[0_10px_18px_rgba(238,174,65,0.28)]"
                        : "bg-soft text-muted-foreground"
                    }`}
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>
            <textarea
              value={reviewNote}
              onChange={(event) => setReviewNote(event.target.value)}
              placeholder="Anything the kitchen should know? (optional)"
              maxLength={240}
              className="mt-4 min-h-24 w-full resize-none rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
            />
            <button
              onClick={handleSubmitReview}
              disabled={!reviewRating}
              className="btn-primary-3d mt-4 w-full rounded-2xl px-4 py-3 font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-45"
            >
              Submit review
            </button>
          </div>
        </div>
      )}

      {queueWelcome && (
        <div className="queue-welcome fixed inset-0 z-40 grid place-items-center bg-black/70 px-4 backdrop-blur-md">
          <div className="queue-welcome-card text-center">
            <div className="mx-auto grid size-28 place-items-center">
              <span className="logo-3d grid size-24 place-items-center rounded-full font-mono text-2xl font-bold tracking-[-0.12em] text-primary-foreground">
                <span className="logo-letter-red">S</span>
                <span className="logo-letter-center">M</span>
                <span className="logo-letter-red">S</span>
              </span>
            </div>
            <p className="mt-7 font-display text-4xl font-bold tracking-tight text-white">
              Enjoy your food
            </p>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">
              You are in the queue
            </p>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

function SummaryRow({ label, value, dot }: { label: string; value: number; dot: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-muted-foreground">
        <span className={`size-1.5 rounded-full ${dot}`} />
        {label}
      </span>
      <span className="font-mono font-medium text-foreground">{value}</span>
    </div>
  );
}
