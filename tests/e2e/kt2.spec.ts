import { test, expect } from "@playwright/test";

const screens = [
  ["home", "success", "/", "Привет, Буся!"],
  ["home", "empty", "/?state=empty", "добавьте питомца"],
  ["home", "error", "/?state=error", "Не удалось загрузить главную"],
  ["home", "loading", "/?state=loading", "Загружаем данные питомца"],
  ["sos", "initial", "/sos", "Что случилось с Бусей?"],
  ["sos", "filled", "/sos?state=filled&pet=barsik", "Что случилось с Барсиком?"],
  ["sos", "error", "/sos?state=error&pet=barsik", "Не удалось начать поиск"],
  ["sos", "success", "/clinics?state=success", "Быстрее всего примет"],
  ["clinics", "success", "/clinics", "Быстрее всего примет"],
  ["clinics", "loading", "/clinics?state=loading", "Ищем клиники рядом"],
  ["clinics", "empty", "/clinics?state=empty", "Свободных клиник рядом нет"],
  ["clinics", "error", "/clinics?state=error", "Не удалось загрузить клиники"],
];

for (const width of [375, 768, 1440]) {
  test("КТ-2, ширина " + width, async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({width, height: width===768 ? 1024 : width===375 ? 844 : 900});
    for (const [screen,state,path,title] of screens) {
      await page.goto(path);
      await expect(page.getByText(title,{exact:false}).first()).toBeVisible();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map(img => img.decode()));
      });
      const file = screen + "-" + state + "-" + width + ".png";
      if (!process.env.CI) await page.screenshot({path:"docs/screens/" + file,fullPage:true,animations:"disabled"});
      expect.soft(await page.evaluate(()=>document.documentElement.scrollWidth),file).toBeLessThanOrEqual(width);
      expect.soft(await page.locator("main button, main a, main h1, main h2").evaluateAll(nodes =>
        nodes.filter(el => el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0).map(el=>el.textContent)),file).toEqual([]);
    }
  });
}

test("срочный поиск без описания и повтор после ошибки", async ({page})=>{
  await page.goto("/");
  await page.getByRole("link",{name:/срочная/}).click();
  await page.getByRole("button",{name:"Найти клиники без описания"}).click();
  await expect(page.getByText("Быстрее всего примет")).toBeVisible();
  await page.getByText("Показать все 3 клиники").click();
  await expect(page.getByRole("article")).toHaveCount(3);
  await page.goto("/sos?state=error&pet=barsik");
  await page.getByText("Повторить поиск").click();
  await expect(page.getByText("Упал со шкафа, хромает на лапу.")).toBeVisible();
});
