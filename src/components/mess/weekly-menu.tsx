import { useMemo, useState } from "react";
import { ArrowUpRight, Ticket } from "lucide-react";
import {
  MENU_NOTICE,
  WEEKLY_MENU,
  currentMealSlot,
  dayHasNonVeg,
  getDayMenu,
  weekdayFromDate,
  type Diet,
  type MenuDish,
  type Weekday,
} from "@/lib/weekly-menu";
import { Card, Label } from "@/components/mess/ui";

const DIET_CLASS: Record<Diet, string> = {
  veg: "bg-leaf-soft text-leaf",
  egg: "bg-amber-soft text-ink",
  nonveg: "bg-tomato-soft text-tomato",
};

const DIET_LABEL: Record<Diet, string> = {
  veg: "Veg",
  egg: "Non-Veg",
  nonveg: "Non-Veg",
};

function DishChip({ dish }: { dish: MenuDish }) {
  const showDiet = dish.diet !== "veg" || Boolean(dish.choiceGroup);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1.5 text-sm">
      <span>{dish.name}</span>
      {showDiet && (
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${DIET_CLASS[dish.diet]}`}
        >
          {DIET_LABEL[dish.diet]}
        </span>
      )}
    </span>
  );
}

export function WeeklyMenuBoard() {
  const today = weekdayFromDate();
  const liveSlot = currentMealSlot();
  const [selectedDay, setSelectedDay] = useState<Weekday>(today);
  const day = getDayMenu(selectedDay);
  const isToday = selectedDay === today;
  const hasNonVeg = dayHasNonVeg(day);

  const groupedMeals = useMemo(
    () =>
      day.meals.map((meal) => {
        const choices = meal.dishes.filter((d) => d.choiceGroup);
        const regular = meal.dishes.filter((d) => !d.choiceGroup);
        return { meal, regular, choices };
      }),
    [day],
  );

  return (
    <div className="space-y-5">
      <div className="sm-rise relative overflow-hidden rounded-[2rem] bg-ink p-5 text-ink-foreground shadow-[0_28px_60px_rgba(38,26,20,0.22)] sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-10 size-56 rounded-full bg-tomato/25 blur-2xl" />
        <div className="pointer-events-none absolute -right-4 bottom-0 size-28 rounded-full bg-amber/20 blur-xl" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/10 to-transparent" />
        <div className="relative z-10">
          <Label>Weekly hostel menu</Label>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            {day.label}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-ink-foreground/70">
            {isToday ? "Today's mess lineup" : `${day.label} mess lineup`} across early morning,
            breakfast, lunch, snacks and dinner.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-soft px-2.5 py-1 text-xs font-semibold text-ink">
              <span className="size-1.5 rounded-full bg-leaf" />
              {isToday ? "Today highlighted" : getDayMenu(today).label} is today
            </span>
            {hasNonVeg && (
              <span className="rounded-full bg-tomato-soft px-2.5 py-1 text-xs font-semibold text-tomato">
                Veg & non-veg options
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="panel-3d flex w-full overflow-x-auto rounded-full p-1 text-sm font-semibold">
        {WEEKLY_MENU.map((item) => {
          const active = item.key === selectedDay;
          const current = item.key === today;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setSelectedDay(item.key)}
              className={`relative min-w-[4.5rem] flex-1 rounded-full px-3 py-1.5 transition-all ${
                active
                  ? "bg-ink text-ink-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_8px_16px_rgba(22,18,15,0.18)]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="block sm:hidden">{item.short}</span>
              <span className="hidden sm:block">{item.label}</span>
              {current && !active && (
                <span className="absolute inset-x-1/2 -bottom-0.5 size-1.5 -translate-x-1/2 rounded-full bg-tomato" />
              )}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {groupedMeals.map(({ meal, regular, choices }, index) => {
          const servingNow = isToday && meal.key === liveSlot;
          return (
            <Card
              key={meal.key}
              delay={40 + index * 50}
              className={servingNow ? "ring-2 ring-tomato/70" : ""}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Label>{meal.time}</Label>
                  <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">
                    {meal.label}
                  </h2>
                </div>
                {servingNow && (
                  <span className="rounded-full bg-tomato px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
                    Serving now
                  </span>
                )}
              </div>

              {choices.length > 0 && (
                <div className="mt-4 rounded-2xl bg-soft p-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    Veg / non-veg choice
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {choices.map((dish) => (
                      <DishChip key={dish.name} dish={dish} />
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {regular.map((dish) => (
                  <DishChip key={dish.name} dish={dish} />
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      <Card delay={320} className="border border-amber/30 bg-amber-soft/40">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber">
              Token desk
            </p>
            <p className="mt-2 text-sm leading-6 text-foreground">{MENU_NOTICE}</p>
          </div>
          <button
            type="button"
            className="btn-primary-3d inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-primary-foreground"
            onClick={() => window.alert("Online token purchase will be available soon.")}
          >
            <Ticket className="size-4" aria-hidden="true" />
            Purchase tokens
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </Card>
    </div>
  );
}
