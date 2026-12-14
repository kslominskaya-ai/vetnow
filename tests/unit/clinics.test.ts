import { expect, test } from "vitest";
import { byWait, clinics, normalizePhone, validPhone } from "@/lib/clinics";
import { translateDbError, validateRequestInput } from "@/lib/requests";

test("ближайший прием первый при любом исходном порядке", () => {
  const input = [...clinics].reverse();
  expect(byWait(input).map((c) => c.minutes)).toEqual([10, 25, 40, 55]);
  expect(input[0].minutes).toBe(55);
});

test("телефон можно вводить с пробелами и скобками и приводить к +7", () => {
  expect(validPhone("+7 (900) 000-00-00")).toBe(true);
  expect(validPhone("89000000000")).toBe(true);
  expect(validPhone("+7 900")).toBe(false);
  expect(validPhone("")).toBe(false);
  expect(normalizePhone("8 (900) 123-45-67")).toBe("+79001234567");
  expect(normalizePhone("+7 900 123 45 67")).toBe("+79001234567");
  expect(normalizePhone("12345")).toBeNull();
});

test("валидация формы срочного запроса ловит пустую кличку и неверный телефон", () => {
  const bad = validateRequestInput({
    clinic_id: 1,
    pet_name: "   ",
    species: "cat",
    phone: "+7 900",
    symptoms: "",
  });
  expect(bad.errors.pet_name).toBeTruthy();
  expect(bad.errors.phone).toBeTruthy();
  expect(bad.normalizedPhone).toBeNull();

  const good = validateRequestInput({
    clinic_id: 1,
    pet_name: "Барсик",
    species: "cat",
    phone: "+7 (900) 123-45-67",
    symptoms: "",
  });
  expect(Object.keys(good.errors)).toHaveLength(0);
  expect(good.normalizedPhone).toBe("+79001234567");
});

test("ошибки базы переводятся в понятные сообщения без сырых кодов", () => {
  const dup = translateDbError({ code: "23505", message: "duplicate key value violates unique constraint" });
  expect(dup).toContain("активный запрос");
  expect(dup).not.toContain("duplicate key");

  const rls = translateDbError({ code: "42501", message: "permission denied for table profiles" });
  expect(rls).toContain("недостаточно прав");
  expect(rls).not.toContain("permission denied");
});
