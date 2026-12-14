export type ClinicDetails = {
  address: string;
  travel: string;
  wait: string;
  doctor: string;
  doctorRole: string;
  experience: string;
  animals: string;
  examNote: string;
};

export type Clinic = {
  id: number;
  name: string;
  minutes: number;
  status: string;
  distance: string;
  price: string;
  rating: string;
  tags: string[];
  details: ClinicDetails;
};

export const clinics: Clinic[] = [
  {
    id: 1,
    name: "Зоовет",
    minutes: 10,
    status: "хирург свободен",
    distance: "1,2 км",
    price: "от 2 000 ₽",
    rating: "4,8 (230)",
    tags: ["первичный осмотр", "рентген", "УЗИ", "хирургия", "стационар"],
    details: {
      address: "ул. Лесная, 5",
      travel: "7 мин в пути",
      wait: "около 3 мин ожидания",
      doctor: "Иванова Анна",
      doctorRole: "дежурный терапевт, хирург",
      experience: "опыт 8 лет",
      animals: "кошки, собаки",
      examNote: "первичный срочный осмотр от 2 000 ₽",
    },
  },
  {
    id: 2,
    name: "Айболит 24",
    minutes: 25,
    status: "врач на приёме",
    distance: "2,5 км",
    price: "от 1 800 ₽",
    rating: "4,5 (118)",
    tags: ["первичный осмотр", "рентген", "анализы", "травматолог"],
    details: {
      address: "ул. Строителей, 24",
      travel: "15 мин в пути",
      wait: "около 10 мин ожидания",
      doctor: "Петров Сергей",
      doctorRole: "дежурный травматолог",
      experience: "опыт 6 лет",
      animals: "кошки, собаки",
      examNote: "первичный срочный осмотр от 1 800 ₽",
    },
  },
  {
    id: 3,
    name: "Вет Плюс",
    minutes: 40,
    status: "хирург на операции",
    distance: "3,1 км",
    price: "от 2 200 ₽",
    rating: "4,9 (312)",
    tags: ["первичный осмотр", "УЗИ", "хирургия"],
    details: {
      address: "пр. Вернадского, 18",
      travel: "20 мин в пути",
      wait: "около 20 мин ожидания",
      doctor: "Смирнова Елена",
      doctorRole: "дежурный хирург",
      experience: "опыт 10 лет",
      animals: "кошки, собаки, грызуны",
      examNote: "первичный срочный осмотр от 2 200 ₽",
    },
  },
  {
    id: 4,
    name: "Зоосфера",
    minutes: 55,
    status: "приём по очереди",
    distance: "4,0 км",
    price: "от 1 900 ₽",
    rating: "4,7 (94)",
    tags: ["первичный осмотр", "стационар"],
    details: {
      address: "ул. Ломоносова, 12",
      travel: "25 мин в пути",
      wait: "около 30 мин ожидания",
      doctor: "Козлов Дмитрий",
      doctorRole: "дежурный терапевт",
      experience: "опыт 5 лет",
      animals: "кошки, собаки, птицы",
      examNote: "первичный срочный осмотр от 1 900 ₽",
    },
  },
];

export function byWait(items: Clinic[]) {
  return [...items].sort((a, b) => a.minutes - b.minutes);
}

export function findClinicById(id: number): Clinic | undefined {
  return clinics.find((c) => c.id === id);
}

export function mergeDbClinics(rows: { id: number; name: string }[]): Clinic[] {
  return byWait(
    rows.map((row) => {
      const preset = findClinicById(row.id);
      if (preset) return { ...preset, name: row.name };
      return {
        id: row.id,
        name: row.name,
        minutes: 30,
        status: "дежурный врач",
        distance: "рядом",
        price: "от 2 000 ₽",
        rating: "4,8",
        tags: ["первичный осмотр"],
        details: {
          address: "адрес уточняется в клинике",
          travel: "15 мин в пути",
          wait: "около 15 мин ожидания",
          doctor: "дежурный врач",
          doctorRole: "терапевт",
          experience: "опыт 5 лет",
          animals: "кошки, собаки",
          examNote: "первичный осмотр от 2 000 ₽",
        },
      };
    })
  );
}

export function validPhone(phone: string) {
  return /^(\+?7|8)\d{10}$/.test(phone.replace(/[\s()-]/g, ""));
}

export function normalizePhone(phone: string): string | null {
  const digits = phone.replace(/[\s()-]/g, "");
  if (/^\+7\d{10}$/.test(digits)) return digits;
  if (/^[78]\d{10}$/.test(digits)) return "+7" + digits.slice(1);
  return null;
}

export function formatPhone(phone: string): string {
  const normalized = normalizePhone(phone);
  if (!normalized) return phone;
  const d = normalized.slice(2);
  return `+7 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8, 10)}`;
}
