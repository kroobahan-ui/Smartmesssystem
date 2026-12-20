export type PsgWeekday =
  "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";

export type PsgMealMenu = {
  early: string;
  morning: string;
  afternoon: string;
  evening: string;
  dinner: string;
};

export type PsgDayMenu = PsgMealMenu & {
  day: PsgWeekday;
};

export const PSG_WEEKLY_MENU: PsgDayMenu[] = [
  {
    day: "Monday",
    early: "Milk, Coffee",
    morning:
      "Idli, Tomato Thokku, Groundnut Chutney, Idli Powder, Gingelly Oil, Ragi Kool, Boiled Egg",
    afternoon:
      "Rice, Drumstick Sambar, Carrot & Beans Poriyal, Rasam, Buttermilk, Appalam, Ghee, Pickle, Full Boiled Egg",
    evening: "Masala Sundal, Bread, Jam, Tea, Milk, Coffee, Badham Powder",
    dinner:
      "Podi Dosa, Sambar, Coconut Chutney, Idli Powder, Gingelly Oil, Curd Rice, Banana, Rice, Rasam, Pickle",
  },
  {
    day: "Tuesday",
    early: "Milk, Coffee, Ragi Malt",
    morning: "Pongal, Kesari, Ulundhu Vadai (1), Tiffin Sambar, Coconut Chutney, Ragi Kool",
    afternoon:
      "Rice, Vendaikkai Puli Kolambu, Beetroot Poriyal, Rasam, Buttermilk, Vadagam, Pickle, Boiled Egg",
    evening: "Thengapal Murukku, Bread, Jam, Tea, Milk, Coffee",
    dinner:
      "Chapati, Potato Peas Kurma, Gobi Masala / Chettinad Chicken Gravy, Curd Rice, Banana, Rice, Rasam, Pickle",
  },
  {
    day: "Wednesday",
    early: "Milk, Coffee",
    morning:
      "Bread Toast, Omelette, Jam, Peas Kurma, Wheat Rava Upma, Coconut Chutney, Veg Salad, Ragi Kool, Sprouted Green Gram",
    afternoon:
      "Soya / Sundal Biryani, Veg Kurma, Onion Raita, Rasam, Curd, Pickle, Potato Chips, Ice Cream",
    evening: "Ragi / Onion Pakoda, Bread, Jam, Tea, Milk, Coffee",
    dinner:
      "Idli, Sambar, Kaara Chutney, Curd Rice, Banana, Rice, Rasam, Pickle, Idli Powder, Gingelly Oil",
  },
  {
    day: "Thursday",
    early: "Milk, Coffee, Badham Powder",
    morning:
      "Wheat Dosa, Idiyappam, Coconut Milk, Sundal Kurma, Coconut Chutney, Ragi Kool, Boiled Egg",
    afternoon:
      "Rice, Paruppu Keerai Kulambu, Cabbage Poriyal, Egg Gravy, Rasam, Buttermilk, Pickle, Rice Vadagam, Ghee",
    evening: "Fruits (1), Bread, Jam, Tea, Milk, Coffee",
    dinner:
      "Parotta, Salna, Pepper Chicken, Mushroom Manchurian / (Roomali Roti, Paneer Butter Masala, Butter Chicken, Baby Corn Manchurian), Curd Rice, Banana, Pickle",
  },
  {
    day: "Friday",
    early: "Milk, Coffee",
    morning: "Tomato Sevai, Rava Sevai, Sambar, Coconut Chutney, Kambu Kool, Boiled Egg",
    afternoon:
      "Bread Halwa / Gulab Jamun, Mint / Arisi Paruppu Satham, Onion Raita, Rice, Rasam, Curd, Pickle, Vadagam, Pickle, Boiled Egg",
    evening: "Onion Samosa (2), Bread, Jam, Tea, Milk, Coffee",
    dinner:
      "Dosa, Sambar, Mint Chutney, Idli Powder, Gingelly Oil, Curd Rice, Banana, Rice, Rasam, Pickle",
  },
  {
    day: "Saturday",
    early: "Milk, Coffee, Ragi Malt",
    morning:
      "Idli, Ragi Semiya, Kadalai Curry, Ulundhu Vadai (1), Coconut Chutney, Idli Powder, Gingelly Oil, Ragi Kool",
    afternoon: "Rice, Dal, Soya Poriyal, Rasam, Buttermilk, Appalam, Pickle, Payasam (Milk / Dal)",
    evening: "Boiled Groundnut / Green Gram, Bread, Jam, Tea, Milk, Coffee",
    dinner: "Chapati, Channa Gravy, Egg Gravy, Curd Rice, Banana, Rice, Rasam, Pickle",
  },
  {
    day: "Sunday",
    early: "Milk, Coffee, Badham Powder",
    morning:
      "Bread Toast / Bombay Toast, Butter, Jam, Veg Sevai, Coconut Chutney, Peas Kurma, Omelette",
    afternoon:
      "Chicken Biryani, Mushroom Biryani, Rice, Veg Kurma, Chilli Gobi, Chettinad Chicken, Onion Raita, Rasam, Curd, Pickle, Potato Chips, Lemon Juice",
    evening: "Biscuit (1 Pkt), Bread, Jam, Tea, Milk, Coffee",
    dinner: "Sambar Rice, Rice Vadagam, Curd Rice, Rice, Rasam, Pickle",
  },
];

export function psgTodayName(date = new Date()): PsgWeekday {
  return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][
    date.getDay()
  ] as PsgWeekday;
}
