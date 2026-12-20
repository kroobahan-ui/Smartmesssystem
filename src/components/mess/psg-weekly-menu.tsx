import { useState } from "react";
import { Printer, CalendarDays } from "lucide-react";
import { PSG_WEEKLY_MENU, psgTodayName, type PsgWeekday } from "@/lib/psg-weekly-menu";

const MEAL_COLUMNS = [
  { key: "early" as const, label: "Early Morning", time: "6:30 AM", icon: "🥛" },
  { key: "morning" as const, label: "Morning", time: "7:15 AM", icon: "🍳" },
  { key: "afternoon" as const, label: "Afternoon", time: "12:00 PM", icon: "🍛" },
  { key: "evening" as const, label: "Evening", time: "4:45 PM", icon: "🥜" },
  { key: "dinner" as const, label: "Dinner", time: "7:00 PM", icon: "🍽️" },
];

export function PsgWeeklyMenuBoard() {
  const today = psgTodayName();
  const [activeDay, setActiveDay] = useState<PsgWeekday>(today);
  const [showFullWeek, setShowFullWeek] = useState(true);

  const activeMenu = PSG_WEEKLY_MENU.find((item) => item.day === activeDay) ?? PSG_WEEKLY_MENU[0];
  const dateLabel = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-5 print:p-0">
      <section className="sm-rise relative overflow-hidden rounded-[2rem] bg-ink p-5 text-ink-foreground shadow-[0_28px_60px_rgba(38,26,20,0.22)] sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-10 size-56 rounded-full bg-tomato/25 blur-2xl" />
        <div className="relative z-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-tomato">
                PSG iTech Hostel · Neelambur
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
                WEEKLY MESS MENU
              </h1>
              <p className="mt-2 text-sm text-ink-foreground/70">
                PSG iTech Hostel – Neelambur, Coimbatore 641 062
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-amber-soft px-3 py-2 text-xs font-semibold text-ink">
                <CalendarDays className="size-4" /> {dateLabel}
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-full bg-soft px-3 py-2 text-xs font-bold text-foreground"
              >
                <Printer className="size-4" /> Print / Download
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="panel-3d flex overflow-x-auto rounded-full p-1 text-sm font-semibold">
          {PSG_WEEKLY_MENU.map((item) => (
            <button
              key={item.day}
              type="button"
              onClick={() => {
                setActiveDay(item.day);
                setShowFullWeek(false);
              }}
              className={`relative min-w-[4.6rem] rounded-full px-3 py-2 transition-all ${activeDay === item.day && !showFullWeek ? "bg-ink text-ink-foreground" : "text-muted-foreground"}`}
            >
              {item.day.slice(0, 3)}
              {item.day === today && (
                <span className="absolute inset-x-1/2 -bottom-0.5 size-1.5 -translate-x-1/2 rounded-full bg-tomato" />
              )}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setActiveDay(today);
            setShowFullWeek(true);
          }}
          className="rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground"
        >
          Today · {today}
        </button>
      </div>

      {showFullWeek ? (
        <div className="card-3d overflow-hidden rounded-2xl print:block">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1180px] border-collapse text-left">
              <thead>
                <tr className="bg-ink text-ink-foreground">
                  <th className="w-[110px] px-4 py-4 font-mono text-[11px] uppercase tracking-[0.16em]">
                    Day
                  </th>
                  {MEAL_COLUMNS.map((meal) => (
                    <th key={meal.key} className="w-[214px] border-l border-white/10 px-3 py-4">
                      <div className="flex items-center gap-2 font-display text-sm font-bold">
                        <span>{meal.icon}</span>
                        {meal.label}
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-ink-foreground/65">
                        {meal.time}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PSG_WEEKLY_MENU.map((item, index) => (
                  <tr
                    key={item.day}
                    className={`border-t border-border/70 align-top ${item.day === today ? "bg-tomato-soft/70" : index % 2 ? "bg-background" : "bg-soft/45"}`}
                  >
                    <th className="px-4 py-4">
                      <span className="block font-display text-base font-bold">{item.day}</span>
                      {item.day === today && (
                        <span className="mt-2 inline-block rounded-full bg-tomato px-2 py-1 text-[9px] font-bold uppercase text-white">
                          Today
                        </span>
                      )}
                    </th>
                    {MEAL_COLUMNS.map((meal) => (
                      <td
                        key={meal.key}
                        className="border-l border-border/70 px-3 py-4 text-[13px] leading-5 text-foreground"
                      >
                        {item[meal.key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <section className="card-3d overflow-hidden rounded-2xl">
          <div className="flex items-center justify-between bg-ink px-5 py-4 text-ink-foreground">
            <h2 className="font-display text-2xl font-bold">{activeMenu.day}</h2>
            {activeMenu.day === today && (
              <span className="rounded-full bg-tomato px-2.5 py-1 text-[10px] font-bold uppercase">
                Today
              </span>
            )}
          </div>
          <div className="divide-y divide-border">
            {MEAL_COLUMNS.map((meal) => (
              <div
                key={meal.key}
                className="grid gap-2 px-4 py-4 sm:grid-cols-[180px_1fr] sm:items-start"
              >
                <div className="flex items-center gap-2 rounded-xl bg-soft px-3 py-2">
                  <span className="text-lg">{meal.icon}</span>
                  <div>
                    <p className="font-display text-sm font-bold">{meal.label}</p>
                    <p className="font-mono text-[10px] text-muted-foreground">{meal.time}</p>
                  </div>
                </div>
                <p className="text-sm leading-6 text-foreground">{activeMenu[meal.key]}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
