export type Clinic = {
  name: string;
  minutes: number;
  status: string;
  distance: string;
  price: string;
  rating: string;
  tags: string[];
  details?: { address: string; travel: string; doctor: string };
};

export const clinics: Clinic[] = [
  { name: "зоовет", minutes: 10, status: "хирург свободен", distance: "1,2 км",
    price: "2 000 ₽", rating: "4,8 (230)", tags: ["хирург", "рентген", "УЗИ"],
    details: { address: "ул. Лесная, 5", travel: "7 мин", doctor: "иванова анна, хирург" } },
  { name: "айболит 24", minutes: 25, status: "врач на приеме", distance: "2,5 км",
    price: "1 800 ₽", rating: "4,5 (118)", tags: ["травматолог", "рентген"] },
  { name: "вет плюс", minutes: 40, status: "хирург на операции", distance: "3,1 км",
    price: "2 200 ₽", rating: "4,9 (312)", tags: ["хирургия", "УЗИ"] },
];

export function byWait(items: Clinic[]) {
  return [...items].sort((a, b) => a.minutes - b.minutes);
}

export function validPhone(phone: string) {
  return /^(\+?7|8)\d{10}$/.test(phone.replace(/[\s()-]/g, ""));
}
