import { test, expect } from "@playwright/test";

const screens = [
  ["home", "success", "/", "Привет, Буся!"],
  ["home", "empty", "/?state=empty", "добавьте питомца"],
  ["home", "error", "/?state=error", "Не удалось загрузить главную"],
  ["home", "loading", "/?state=loading", "загружаем данные питомца"],
  ["sos", "initial", "/sos", "запрос в Зоовет"],
  ["sos", "filled", "/sos?state=filled&pet=barsik", "запрос в Зоовет"],
  ["sos", "error", "/sos?state=error&pet=barsik", "не удалось отправить запрос"],
  ["clinics", "success", "/clinics?state=success", "быстрее всего примет"],
  ["clinics", "loading", "/clinics?state=loading", "загружаем список клиник"],
  ["clinics", "empty", "/clinics?state=empty", "свободных клиник не нашлось"],
  ["clinics", "error", "/clinics?state=error", "не удалось загрузить клиники"],
];

for (const width of [375, 768, 1440]) {
  test("экраны и отсутствие переполнения, ширина " + width, async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({
      width,
      height: width === 768 ? 1024 : width === 375 ? 844 : 900,
    });
    for (const [screen, state, path, title] of screens) {
      await page.goto(path);
      await expect(page.getByText(title, { exact: false }).first()).toBeVisible();
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      const label = `${screen}-${state}-${width}`;
      expect
        .soft(await page.evaluate(() => document.documentElement.scrollWidth), label)
        .toBeLessThanOrEqual(width);
    }
  });
}

test("переход с главной SOS сразу на выдачу клиник и фильтрация (A2 -> A6)", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /срочная/ }).click();
  await expect(page).toHaveURL(/\/clinics/);
  await expect(page.getByText("быстрее всего примет")).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(4);

  await page.getByRole("button", { name: /уточнить поиск/ }).click();
  await page.getByRole("button", { name: "УЗИ", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(2);

  await page.getByRole("button", { name: "сбросить фильтр" }).click();
  await expect(page.getByRole("article")).toHaveCount(4);
});
