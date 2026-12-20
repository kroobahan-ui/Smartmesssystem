import { PSG_WEEKLY_MENU } from "./psg-weekly-menu";

export type Weekday =
  "sunday" | "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday";

export type MealSlotKey = "earlyMorning" | "breakfast" | "lunch" | "snacks" | "dinner";
export type Diet = "veg" | "egg" | "nonveg";

export type MenuDish = {
  name: string;
  diet: Diet;
  /** Dishes that share a group are served as a veg / non-veg choice. */
  choiceGroup?: string;
};

export type MealSlot = {
  key: MealSlotKey;
  label: string;
  time: string;
  startHour: number;
  startMinute: number;
  dishes: MenuDish[];
};

export type DayMenu = {
  key: Weekday;
  label: string;
  short: string;
  meals: MealSlot[];
};

function dish(name: string, diet: Diet = "veg", choiceGroup?: string): MenuDish {
  const inferredDiet = /\b(chicken|egg)\b/i.test(name) ? ("nonveg" as const) : diet;
  return { name, diet: inferredDiet, choiceGroup };
}

function slot(
  key: MealSlotKey,
  label: string,
  time: string,
  startHour: number,
  startMinute: number,
  dishes: MenuDish[],
): MealSlot {
  return { key, label, time, startHour, startMinute, dishes };
}

const EARLY = (dishes: MenuDish[]) =>
  slot("earlyMorning", "Early Morning", "6:30 AM", 6, 30, dishes);
const BREAKFAST = (dishes: MenuDish[]) => slot("breakfast", "Breakfast", "7:15 AM", 7, 15, dishes);
const LUNCH = (dishes: MenuDish[]) => slot("lunch", "Lunch", "12:00 PM", 12, 0, dishes);
const SNACKS = (dishes: MenuDish[]) => slot("snacks", "Evening Snacks", "4:45 PM", 16, 45, dishes);
const DINNER = (dishes: MenuDish[]) => slot("dinner", "Dinner", "7:00 PM", 19, 0, dishes);

const MILK_COFFEE = [dish("Milk"), dish("Coffee")];

const WEEKLY_MENU_SOURCE: DayMenu[] = [
  {
    key: "sunday",
    label: "Sunday",
    short: "Sun",
    meals: [
      EARLY(MILK_COFFEE),
      BREAKFAST([
        dish("Idly"),
        dish("Medu Vada"),
        dish("Sambar"),
        dish("Coconut Chutney"),
        dish("Tomato Chutney"),
        dish("Tea"),
        dish("Coffee"),
      ]),
      LUNCH([
        dish("White Rice"),
        dish("Chicken Gravy", "nonveg"),
        dish("Egg Drop Curry", "egg"),
        dish("Onion-Cucumber Raita"),
        dish("Curd"),
        dish("Appalam"),
        dish("Pickle"),
        dish("Rasam"),
        dish("Ice Cream"),
      ]),
      SNACKS([
        dish("Bread Halwa (1 pc)"),
        dish("Idiyappam"),
        dish("Coconut Milk"),
        dish("Tea"),
        dish("Coffee"),
      ]),
      DINNER([
        dish("Ghee Roast"),
        dish("Poori"),
        dish("Potato Masala"),
        dish("Coconut Chutney"),
        dish("Sambar"),
        dish("Variety Rice"),
        dish("Milk"),
        dish("Banana"),
      ]),
    ],
  },
  {
    key: "monday",
    label: "Monday",
    short: "Mon",
    meals: [
      EARLY(MILK_COFFEE),
      BREAKFAST([
        dish("Lemon Rice"),
        dish("White Rice"),
        dish("Sambar"),
        dish("Potato Fry"),
        dish("Curd"),
        dish("Appalam"),
        dish("Pickle"),
        dish("Rasam"),
      ]),
      LUNCH([
        dish("White Rice"),
        dish("Drumstick Sambar"),
        dish("Cabbage Poriyal"),
        dish("Chow Chow Kootu"),
        dish("Curd"),
        dish("Appalam"),
        dish("Pickle"),
        dish("Rasam"),
      ]),
      SNACKS([dish("Onion Pakoda"), dish("Tea"), dish("Coffee")]),
      DINNER([
        dish("Dosa"),
        dish("Sambar"),
        dish("Coconut Chutney"),
        dish("Tomato Chutney"),
        dish("Variety Rice"),
        dish("Milk"),
        dish("Banana"),
      ]),
    ],
  },
  {
    key: "tuesday",
    label: "Tuesday",
    short: "Tue",
    meals: [
      EARLY(MILK_COFFEE),
      BREAKFAST([
        dish("Podi Idly"),
        dish("Chola Poori"),
        dish("Potato Masala"),
        dish("Sambar"),
        dish("Coconut Chutney"),
        dish("Tea"),
        dish("Coffee"),
      ]),
      LUNCH([
        dish("Veg Biryani"),
        dish("Onion Raita"),
        dish("White Rice"),
        dish("Brinjal Curry (Ennai Kathirikai)"),
        dish("Curd"),
        dish("Appalam"),
        dish("Pickle"),
        dish("Rasam"),
      ]),
      SNACKS([dish("Sweet Bonda / Vegetable Cutlet"), dish("Tea"), dish("Coffee")]),
      DINNER([
        dish("Chappathi"),
        dish("Chenna Masala"),
        dish("White Rice"),
        dish("Rasam"),
        dish("Curd"),
        dish("Mor Milagai (Fried Chillies)"),
      ]),
    ],
  },
  {
    key: "wednesday",
    label: "Wednesday",
    short: "Wed",
    meals: [
      EARLY(MILK_COFFEE),
      BREAKFAST([
        dish("Idly"),
        dish("Sambar"),
        dish("Coconut Chutney"),
        dish("Tomato Chutney"),
        dish("Variety Rice"),
        dish("Tea"),
        dish("Coffee"),
      ]),
      LUNCH([
        dish("White Rice"),
        dish("Kara Kuzhambu"),
        dish("Beetroot Poriyal"),
        dish("Keerai Kootu"),
        dish("Curd"),
        dish("Appalam"),
        dish("Pickle"),
        dish("Rasam"),
      ]),
      SNACKS([dish("Sundal (50g)"), dish("Biscuit"), dish("Tea"), dish("Coffee")]),
      DINNER([
        dish("Parotta"),
        dish("Kurma"),
        dish("Chicken Gravy", "nonveg", "wed-dinner-main"),
        dish("Paneer Butter Masala", "veg", "wed-dinner-main"),
        dish("White Rice"),
        dish("Rasam"),
        dish("Curd"),
      ]),
    ],
  },
  {
    key: "thursday",
    label: "Thursday",
    short: "Thu",
    meals: [
      EARLY(MILK_COFFEE),
      BREAKFAST([
        dish("Tomato Rice"),
        dish("White Rice"),
        dish("Sambar"),
        dish("Potato Fry"),
        dish("Curd"),
        dish("Appalam"),
        dish("Pickle"),
        dish("Rasam"),
      ]),
      LUNCH([
        dish("White Rice"),
        dish("Ridge Gourd (Peerkangai) Sambar"),
        dish("Carrot Beans Poriyal"),
        dish("Curd"),
        dish("Appalam"),
        dish("Rasam"),
      ]),
      SNACKS([dish("Onion Samosa (2 pcs)"), dish("Tea"), dish("Coffee")]),
      DINNER([
        dish("Idly"),
        dish("Sambar"),
        dish("Coconut Chutney"),
        dish("Tomato Chutney"),
        dish("Variety Rice"),
        dish("Milk"),
        dish("Banana"),
      ]),
    ],
  },
  {
    key: "friday",
    label: "Friday",
    short: "Fri",
    meals: [
      EARLY(MILK_COFFEE),
      BREAKFAST([
        dish("Rava Upma"),
        dish("Semiya Upma"),
        dish("Coconut Chutney"),
        dish("Sambar"),
        dish("Tea"),
        dish("Coffee"),
      ]),
      LUNCH([
        dish("White Rice"),
        dish("Mor Kuzhambu (Buttermilk Curry)"),
        dish("Potato Roast"),
        dish("Curd"),
        dish("Appalam"),
        dish("Pickle"),
        dish("Rasam"),
      ]),
      SNACKS([dish("Wheat Cake / Vegetable Puff"), dish("Tea"), dish("Coffee")]),
      DINNER([
        dish("Chappathi"),
        dish("Veg Kurma"),
        dish("White Rice"),
        dish("Rasam"),
        dish("Curd"),
      ]),
    ],
  },
  {
    key: "saturday",
    label: "Saturday",
    short: "Sat",
    meals: [
      EARLY(MILK_COFFEE),
      BREAKFAST([
        dish("Pongal"),
        dish("Medu Vada"),
        dish("Sambar"),
        dish("Coconut Chutney"),
        dish("Tea"),
        dish("Coffee"),
      ]),
      LUNCH([
        dish("Veg Pulao"),
        dish("Onion Raita"),
        dish("White Rice"),
        dish("Sambar"),
        dish("Potato Poriyal"),
        dish("Curd"),
        dish("Appalam"),
        dish("Pickle"),
        dish("Rasam"),
      ]),
      SNACKS([dish("Biscuit (1 Pkt)"), dish("Tea"), dish("Coffee")]),
      DINNER([
        dish("Pudina (Mint) Rice"),
        dish("Curd Rice"),
        dish("Potato Fry"),
        dish("White Rice"),
        dish("Rasam"),
      ]),
    ],
  },
];

export const WEEKLY_MENU: DayMenu[] = PSG_WEEKLY_MENU.map((day) => ({
  key: day.day.toLowerCase() as Weekday,
  label: day.day,
  short: day.day.slice(0, 3),
  meals: [
    EARLY([dish(day.early)]),
    BREAKFAST([dish(day.morning)]),
    LUNCH([dish(day.afternoon)]),
    SNACKS([dish(day.evening)]),
    DINNER([dish(day.dinner)]),
  ],
}));

export const MENU_NOTICE = "Tokens must be purchased online. Menu is subject to availability.";

const WEEKDAY_BY_INDEX: Weekday[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export function weekdayFromDate(date = new Date()): Weekday {
  return WEEKDAY_BY_INDEX[date.getDay()];
}

export function getDayMenu(day: Weekday): DayMenu {
  return WEEKLY_MENU.find((d) => d.key === day) ?? WEEKLY_MENU[0];
}

export function currentMealSlot(date = new Date()): MealSlotKey {
  const minutes = date.getHours() * 60 + date.getMinutes();
  if (minutes < 7 * 60 + 15) return "earlyMorning";
  if (minutes < 12 * 60) return "breakfast";
  if (minutes < 16 * 60 + 45) return "lunch";
  if (minutes < 19 * 60) return "snacks";
  return "dinner";
}

export function dayHasNonVeg(day: DayMenu) {
  return day.meals.some((meal) => meal.dishes.some((d) => d.diet !== "veg"));
}
