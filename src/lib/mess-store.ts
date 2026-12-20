import { useSyncExternalStore } from "react";

export type ItemStatus = "preparing" | "ready" | "low" | "finished";
export type MealKey = "breakfast" | "lunch" | "dinner";

export type FoodItem = {
  id: string;
  name: string;
  note: string;
  emoji: string;
  status: ItemStatus;
  servings: number;
  capacity: number;
};

export type Meal = {
  key: MealKey;
  label: string;
  window: string;
  startHour: number;
  endHour: number;
  items: FoodItem[];
};

export type AlertTone = "good" | "warn" | "bad" | "info";

export type MessAlert = {
  id: string;
  title: string;
  detail: string;
  tone: AlertTone;
  time: string;
  meal: MealKey;
};

export type FoodReview = {
  id: string;
  meal: MealKey;
  rating: number;
  note: string;
  createdAt: number;
};

export type MessState = {
  meals: Record<MealKey, Meal>;
  queueSize: number;
  lastTokenNumber: number;
  myToken: { number: number; joinedAtQueueSize: number } | null;
  alerts: MessAlert[];
  reviews: FoodReview[];
  updatedAt: number;
};

export const STATUS_LABEL: Record<ItemStatus, string> = {
  preparing: "Preparing",
  ready: "Ready to Serve",
  low: "Running Low",
  finished: "Finished",
};

export const SECONDS_PER_STUDENT = 25;

const STORAGE_KEY = "smartmess.state.v1";

function clockNow() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function item(
  id: string,
  name: string,
  note: string,
  emoji: string,
  status: ItemStatus,
  servings: number,
  capacity: number,
): FoodItem {
  return { id, name, note, emoji, status, servings, capacity };
}

function initialState(): MessState {
  return {
    queueSize: 18,
    lastTokenNumber: 46,
    myToken: null,
    reviews: [],
    updatedAt: Date.now(),
    alerts: [
      {
        id: "a1",
        title: "Lunch is ready to serve",
        detail: "Rajma Chawal and Dal are on the counter",
        tone: "good",
        time: "12:31",
        meal: "lunch",
      },
      {
        id: "a2",
        title: "Chapati is running low",
        detail: "About 6 servings left, come early",
        tone: "warn",
        time: "12:38",
        meal: "lunch",
      },
      {
        id: "a3",
        title: "Salad has finished",
        detail: "No more servings for this meal",
        tone: "bad",
        time: "12:40",
        meal: "lunch",
      },
    ],
    meals: {
      breakfast: {
        key: "breakfast",
        label: "Breakfast",
        window: "07:30 – 09:30",
        startHour: 7,
        endHour: 10,
        items: [
          item("b1", "Poha", "with peanuts & lemon", "🥣", "finished", 0, 80),
          item("b2", "Boiled Eggs", "two per plate", "🥚", "finished", 0, 60),
          item("b3", "Bread & Jam", "toasted on request", "🍞", "finished", 0, 70),
          item("b4", "Masala Chai", "freshly brewed", "☕", "finished", 0, 120),
        ],
      },
      lunch: {
        key: "lunch",
        label: "Lunch",
        window: "12:00 – 14:00",
        startHour: 10,
        endHour: 16,
        items: [
          item("l1", "Rajma Chawal", "kidney beans & rice", "🍛", "ready", 72, 100),
          item("l2", "Chapati", "whole wheat, hot", "🫓", "low", 6, 90),
          item("l3", "Dal Tadka", "yellow lentil, tempered", "🥘", "ready", 55, 80),
          item("l4", "Steamed Rice", "plain, unlimited", "🍚", "ready", 60, 90),
          item("l5", "Mixed Veg", "seasonal sabzi", "🥕", "preparing", 40, 80),
          item("l6", "Salad", "cucumber, onion, tomato", "🥗", "finished", 0, 50),
        ],
      },
      dinner: {
        key: "dinner",
        label: "Dinner",
        window: "19:30 – 21:30",
        startHour: 16,
        endHour: 24,
        items: [
          item("d1", "Paneer Butter Masala", "Sunday special", "🧀", "preparing", 70, 90),
          item("d2", "Jeera Rice", "cumin tempered", "🍚", "preparing", 80, 90),
          item("d3", "Chapati", "whole wheat, hot", "🫓", "preparing", 90, 90),
          item("d4", "Gulab Jamun", "two per plate", "🍮", "preparing", 60, 60),
        ],
      },
    },
  };
}

let state: MessState = initialState();
let hydrated = false;
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  void fetch("/api/mess-state", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ state }),
  }).catch(() => {
    /* offline mode keeps localStorage as the source of truth */
  });
}

function emit() {
  listeners.forEach((l) => l());
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MessState;
      if (parsed?.meals?.lunch) state = parsed;
    }
  } catch {
    /* ignore */
  }
  void fetch("/api/mess-state")
    .then((response) => (response.ok ? response.json() : null))
    .then((payload: { state?: MessState | null } | null) => {
      if (!payload?.state?.meals?.lunch) return;
      state = payload.state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      emit();
    })
    .catch(() => {
      /* offline mode keeps the local snapshot */
    });
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY || !e.newValue) return;
    try {
      state = JSON.parse(e.newValue) as MessState;
      emit();
    } catch {
      /* ignore */
    }
  });
}

function setState(updater: (s: MessState) => MessState) {
  state = { ...updater(state), updatedAt: Date.now() };
  persist();
  emit();
}

export function subscribe(listener: () => void) {
  hydrate();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState() {
  return state;
}

const serverSnapshot = initialState();
export function getServerState() {
  return serverSnapshot;
}

export function useMessState() {
  return useSyncExternalStore(subscribe, getState, getServerState);
}

/* ---------- derived helpers ---------- */

export function currentMealKey(date = new Date()): MealKey {
  const h = date.getHours();
  if (h < 10) return "breakfast";
  if (h < 16) return "lunch";
  return "dinner";
}

export function waitMinutes(queueSize: number) {
  return Math.max(1, Math.round((queueSize * SECONDS_PER_STUDENT) / 60));
}

export function queuePositionForToken(queueSize: number, joinedAtQueueSize: number) {
  return Math.max(1, queueSize - joinedAtQueueSize + 1);
}

export function crowdLevel(queueSize: number): { label: "Low" | "Medium" | "High"; steps: number } {
  if (queueSize <= 10) return { label: "Low", steps: 1 };
  if (queueSize <= 25) return { label: "Medium", steps: 2 };
  return { label: "High", steps: 3 };
}

export function availabilitySummary(meal: Meal) {
  const counts = { preparing: 0, ready: 0, low: 0, finished: 0 } as Record<ItemStatus, number>;
  meal.items.forEach((i) => (counts[i.status] += 1));
  const servings = meal.items.reduce((sum, i) => sum + i.servings, 0);
  return { counts, servings, total: meal.items.length };
}

/* ---------- actions ---------- */

function pushAlert(s: MessState, alert: Omit<MessAlert, "id" | "time">): MessState {
  return {
    ...s,
    alerts: [
      { ...alert, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, time: clockNow() },
      ...s.alerts,
    ].slice(0, 20),
  };
}

export function setItemStatus(meal: MealKey, itemId: string, status: ItemStatus) {
  setState((s) => {
    const m = s.meals[meal];
    const target = m.items.find((i) => i.id === itemId);
    let next: MessState = {
      ...s,
      meals: {
        ...s.meals,
        [meal]: {
          ...m,
          items: m.items.map((i) =>
            i.id === itemId
              ? { ...i, status, servings: status === "finished" ? 0 : i.servings }
              : i,
          ),
        },
      },
    };
    if (target) {
      const tone: AlertTone =
        status === "ready"
          ? "good"
          : status === "low"
            ? "warn"
            : status === "finished"
              ? "bad"
              : "info";
      next = pushAlert(next, {
        title: `${target.name} is ${STATUS_LABEL[status].toLowerCase()}`,
        detail: `${m.label} counter updated`,
        tone,
        meal,
      });
    }
    return next;
  });
}

export function setItemServings(meal: MealKey, itemId: string, servings: number) {
  setState((s) => {
    const m = s.meals[meal];
    return {
      ...s,
      meals: {
        ...s.meals,
        [meal]: {
          ...m,
          items: m.items.map((i) =>
            i.id === itemId
              ? {
                  ...i,
                  servings: Math.max(0, Math.min(999, Math.round(servings))),
                  capacity: Math.max(i.capacity, Math.round(servings)),
                }
              : i,
          ),
        },
      },
    };
  });
}

export function setQueueSize(size: number) {
  setState((s) => ({ ...s, queueSize: Math.max(0, Math.min(500, Math.round(size))) }));
}

export function joinQueue() {
  setState((s) => {
    const number = s.lastTokenNumber + 1;
    return {
      ...s,
      lastTokenNumber: number,
      queueSize: s.queueSize + 1,
      myToken: { number, joinedAtQueueSize: s.queueSize + 1 },
    };
  });
}

export function leaveQueue() {
  setState((s) => ({
    ...s,
    myToken: null,
    queueSize: Math.max(0, s.queueSize - 1),
  }));
}

export function submitReview(meal: MealKey, rating: number, note: string) {
  setState((s) => ({
    ...s,
    reviews: [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        meal,
        rating: Math.max(1, Math.min(5, Math.round(rating))),
        note: note.trim().slice(0, 240),
        createdAt: Date.now(),
      },
      ...(s.reviews ?? []),
    ].slice(0, 50),
  }));
}

export function sendAlert(meal: MealKey, title: string, detail: string, tone: AlertTone) {
  setState((s) => pushAlert(s, { title, detail, tone, meal }));
}

export function resetDemo() {
  setState(() => initialState());
}
