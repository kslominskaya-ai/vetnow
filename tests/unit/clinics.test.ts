import { expect, test } from "vitest";
import { byWait, clinics, validPhone } from "@/lib/clinics";

test("ближайший прием первый при любом исходном порядке", () => {
  const input = [...clinics].reverse();
  expect(byWait(input).map(c => c.minutes)).toEqual([10, 25, 40]);
  expect(input[0].minutes).toBe(40);
});

test("телефон можно вводить с пробелами и скобками", () => {
  expect(validPhone("+7 (900) 000-00-00")).toBe(true);
  expect(validPhone("89000000000")).toBe(true);
  expect(validPhone("+7 900")).toBe(false);
  expect(validPhone("")).toBe(false);
});
