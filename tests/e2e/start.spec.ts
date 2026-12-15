import { test, expect } from "@playwright/test";

test("от списка до подтверждения", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/kt1");
  const cards = page.getByRole("article");
  await expect(cards).toHaveCount(4);
  await expect(cards).toContainText(["Зоовет", "Айболит 24", "Вет Плюс", "Зоосфера"]);
  await cards.first().getByText("клиника «Зоовет»").click();
  await expect(page.getByText("Иванова Анна")).toBeVisible();
  await page.getByText("отправить срочный запрос", { exact: true }).click();
  await page.getByRole("button", { name: "отправить запрос" }).click();
  await expect(page.getByText("ждем ответа клиники")).toBeVisible();
  await expect(page.getByText("«Зоовет» ждет вас")).toBeVisible({ timeout: 15000 });
});

test("быстрая запись, проверка телефона и отмена", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/kt1");
  await page.getByText("записаться").nth(1).click();
  await expect(page.getByRole("dialog")).toContainText("Айболит 24");
  await page.getByLabel("телефон для клиники").fill("123");
  await page.getByText("отправить запрос", { exact: true }).click();
  const warning = page.getByRole("dialog").getByRole("alert");
  await expect(warning).toBeVisible();
  await expect(warning).toContainText("Введите 11 цифр");
  await page.getByLabel("телефон для клиники").fill("+7 900 000 00 00");
  await page.getByText("отправить запрос", { exact: true }).click();
  await page.getByText("отменить запрос").click();
  await expect(page.getByRole("article")).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("серверный маршрут доступен без ключей", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(await response.json()).toMatchObject({ ok: true });
});
