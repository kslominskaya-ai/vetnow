import { test, expect } from "@playwright/test";

const ownerEmail = process.env.TEST_OWNER_EMAIL || "owner1@vetnow.test";
const adminEmail = process.env.TEST_ADMIN_EMAIL || "admin@vetnow.test";
const testPassword = process.env.TEST_USER_PASSWORD || "";

async function clearOwnerRequests(page: import("@playwright/test").Page) {
  await expect(page.getByText("загружаем ваши срочные запросы…")).toHaveCount(0, {
    timeout: 15000,
  });
  while (await page.getByRole("button", { name: /отменить запрос|удалить запись/ }).count()) {
    await page
      .getByRole("button", { name: /отменить запрос|удалить запись/ })
      .first()
      .click();
    await page.getByRole("button", { name: "да, удалить" }).click();
    await expect(page.getByRole("button", { name: "да, удалить" })).toHaveCount(0, {
      timeout: 15000,
    });
  }
}

test("регрессия бага: ссылка /sos?clinic=999 отправляет запрос в первую доступную клинику без ошибки 23503", async ({
  page,
}) => {
  test.setTimeout(60000);
  expect(
    testPassword,
    "Для регрессионного E2E-теста задайте TEST_USER_PASSWORD в окружении или GitHub Secrets"
  ).toBeTruthy();

  await page.goto("/login");
  await page.getByLabel("электронная почта").fill(ownerEmail);
  await page.getByLabel("пароль").fill(testPassword);
  await page.getByRole("button", { name: "войти", exact: true }).click();
  await expect(page).toHaveURL(/\/requests/, { timeout: 15000 });
  await clearOwnerRequests(page);

  // Воспроизведение бага: открываем /sos с несуществующим id клиники 999
  await page.goto("/sos?clinic=999&pet=barsik", { waitUntil: "networkidle" });
  await expect(page.getByText("запрос в Зоовет")).toBeVisible();
  await page.getByLabel("телефон для клиники").fill("+7 900 123 45 67");
  await page.getByRole("button", { name: "отправить без описания" }).click();

  // Ожидалось: запрос успешно создаётся в «Зоовет» (id = 1) и открывается /requests
  await expect(page).toHaveURL(/\/requests/, { timeout: 15000 });
  await expect(page.getByText("ждём ответа клиники")).toBeVisible();

  // Убираем тестовую запись за собой
  await clearOwnerRequests(page);
  await expect(page.getByText("срочных запросов пока нет")).toBeVisible();
});

test("ключевой сценарий по acceptance criteria: вход -> клиники -> запрос -> дубль -> правка -> админ -> удаление", async ({
  page,
}) => {
  test.setTimeout(90000);
  expect(
    testPassword,
    "Для сквозного E2E-теста задайте TEST_USER_PASSWORD в окружении или GitHub Secrets"
  ).toBeTruthy();

  // 1. Вход владельца и пустое состояние
  await page.goto("/login");
  await page.getByLabel("электронная почта").fill(ownerEmail);
  await page.getByLabel("пароль").fill(testPassword);
  await page.getByRole("button", { name: "войти", exact: true }).click();
  await expect(page).toHaveURL(/\/requests/, { timeout: 15000 });

  await clearOwnerRequests(page);
  await expect(page.getByText("срочных запросов пока нет")).toBeVisible();

  // 2. Выдача клиник A6 из живой базы и фильтр УЗИ
  await page.getByRole("link", { name: "выбрать клинику" }).click();
  await expect(page).toHaveURL(/\/clinics/);
  await expect(page.getByRole("article")).toHaveCount(4);
  await expect(page.getByRole("heading", { name: "Зоовет" })).toBeVisible();

  await page.getByRole("button", { name: /уточнить поиск/ }).click();
  await page.getByRole("button", { name: "УЗИ", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
  await page.getByRole("button", { name: "сбросить фильтр" }).click();
  await expect(page.getByRole("article")).toHaveCount(4);

  // 3. Проверка валидации формы и создание срочного запроса (A9 -> A10)
  await page.getByRole("link", { name: /записаться онлайн/ }).first().click();
  await expect(page).toHaveURL(/\/sos\?clinic=1/);
  await page.waitForLoadState("networkidle");

  await page.getByLabel("телефон для клиники").fill("+7 900");
  await page.getByRole("button", { name: /отправить/ }).click();
  await expect(page.getByText("введите номер в формате +7 900 000 00 00")).toBeVisible();

  await page.getByLabel("кличка питомца").fill("Барсик");
  await page.getByLabel("телефон для клиники").fill("+7 900 123 45 67");
  await page.getByLabel(/что случилось/).fill("Хромает на лапу");
  await page.getByRole("button", { name: "отправить срочный запрос" }).click();

  await expect(page).toHaveURL(/\/requests/, { timeout: 15000 });
  await expect(page.getByText("ждём ответа клиники")).toBeVisible();
  await expect(page.getByText("Хромает на лапу")).toBeVisible();

  // 4. Обратный случай: повторный активный запрос в ту же клинику отклоняется базой
  await page.goto("/sos?clinic=1&pet=barsik", { waitUntil: "networkidle" });
  await page.getByLabel("телефон для клиники").fill("+7 900 123 45 67");
  await page.getByRole("button", { name: /отправить/ }).click();
  await expect(page.getByText(/у вас уже есть активный запрос в эту клинику/i)).toBeVisible({
    timeout: 15000,
  });

  // 5. Редактирование запроса владельцем (UPDATE)
  await page.goto("/requests", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "изменить данные" }).click();
  await page.getByLabel(/описание/).fill("Хромает на переднюю лапу");
  await page.getByRole("button", { name: "сохранить" }).click();
  // Ждём, пока форма редактирования закроется после ответа Supabase UPDATE
  await expect(page.getByRole("button", { name: "сохранить" })).toHaveCount(0, { timeout: 15000 });
  await expect(page.getByText("Хромает на переднюю лапу")).toBeVisible({ timeout: 15000 });

  // 6. Выход владельца и вход администратором клиники «Зоовет»
  await page.getByRole("button", { name: "выйти" }).click();
  await expect(page).toHaveURL(/\/login/, { timeout: 15000 });

  await page.getByLabel("электронная почта").fill(adminEmail);
  await page.getByLabel("пароль").fill(testPassword);
  await page.getByRole("button", { name: "войти", exact: true }).click();
  await expect(page).toHaveURL(/\/clinic/, { timeout: 15000 });
  await expect(page.getByText("загружаем входящие запросы клиники…")).toHaveCount(0, {
    timeout: 15000,
  });
  await expect(page.getByText("Хромает на переднюю лапу")).toBeVisible({ timeout: 15000 });

  await page.getByRole("button", { name: "подтвердить приём" }).first().click();
  await expect(page.getByText("клиника ждёт вас")).toBeVisible({ timeout: 15000 });

  // 7. Возврат владельцем, проверка статуса A11 и удаление (DELETE) -> пустое состояние
  await page.getByRole("button", { name: "выйти" }).click();
  await expect(page).toHaveURL(/\/login/, { timeout: 15000 });

  await page.getByLabel("электронная почта").fill(ownerEmail);
  await page.getByLabel("пароль").fill(testPassword);
  await page.getByRole("button", { name: "войти", exact: true }).click();
  await expect(page).toHaveURL(/\/requests/, { timeout: 15000 });
  await expect(page.getByText("загружаем ваши срочные запросы…")).toHaveCount(0, {
    timeout: 15000,
  });
  await expect(page.getByText("Зоовет ждёт вас")).toBeVisible({ timeout: 15000 });

  await page.getByRole("button", { name: "удалить запись" }).click();
  await page.getByRole("button", { name: "да, удалить" }).click();
  await expect(page.getByText("срочных запросов пока нет")).toBeVisible({ timeout: 15000 });
});
