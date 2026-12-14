# Vetnow. КТ-2 «Фронтенд» и КТ-3 «Данные и доступ»

Учебный сценарий срочной помощи для владельца питомца и администратора клиники на живой базе Supabase. Откройте главную, войдите в аккаунт (`/login`), нажмите «срочная помощь» (`/clinics`), выберите клинику, отправьте срочный запрос (`/sos`) и отслеживайте статус в разделе «мои записи» (`/requests`). Администратор клиники видит входящие запросы своей клиники в `/clinic` и может подтвердить или отклонить приём.

## Запуск

Нужны Git и Node.js 24 LTS. На macOS проверено с Node 24.22.3. Для работы с живой базой скопируйте `.env.example` в `.env.local` и заполните `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (только публичный ключ, без `sb_secret_`). Схема базы описана в [docs/schema.md](docs/schema.md) и создаётся миграцией [supabase/migrations/20261210000100_vetnow.sql](supabase/migrations/20261210000100_vetnow.sql), аудит доступа и секретов в [docs/security.md](docs/security.md).

```sh
git clone https://github.com/kslominskaya-ai/vetnow.git
cd vetnow
npm ci
npm run dev
```

Перейдите по адресу [http://localhost:3000](http://localhost:3000). Если порт занят, используйте порт из терминала. Для точного совпадения со снимками нужен локальный Cygre. Подробности и ссылка на Figma есть в [DESIGN.md](DESIGN.md).

## Состояния экранов

Адреса открываются после запуска проекта. Каждый параметр state фиксирует пример для проверки. Справа ссылки на снимки в пикселях.

| Экран | Состояние | Адрес | 375 | 768 | 1440 |
|---|---|---|---|---|---|
| Главная | Успех | [`/`](http://localhost:3000/) | [375](docs/screens/home-success-375.png) | [768](docs/screens/home-success-768.png) | [1440](docs/screens/home-success-1440.png) |
| Главная | Нет питомца | [`/?state=empty`](http://localhost:3000/?state=empty) | [375](docs/screens/home-empty-375.png) | [768](docs/screens/home-empty-768.png) | [1440](docs/screens/home-empty-1440.png) |
| Главная | Ошибка | [`/?state=error`](http://localhost:3000/?state=error) | [375](docs/screens/home-error-375.png) | [768](docs/screens/home-error-768.png) | [1440](docs/screens/home-error-1440.png) |
| Главная | Загрузка | [`/?state=loading`](http://localhost:3000/?state=loading) | [375](docs/screens/home-loading-375.png) | [768](docs/screens/home-loading-768.png) | [1440](docs/screens/home-loading-1440.png) |
| Срочная помощь | До ввода | [`/sos`](http://localhost:3000/sos) | [375](docs/screens/sos-initial-375.png) | [768](docs/screens/sos-initial-768.png) | [1440](docs/screens/sos-initial-1440.png) |
| Срочная помощь | С описанием | [`/sos?state=filled&pet=barsik`](http://localhost:3000/sos?state=filled&pet=barsik) | [375](docs/screens/sos-filled-375.png) | [768](docs/screens/sos-filled-768.png) | [1440](docs/screens/sos-filled-1440.png) |
| Срочная помощь | Ошибка отправки | [`/sos?state=error&pet=barsik`](http://localhost:3000/sos?state=error&pet=barsik) | [375](docs/screens/sos-error-375.png) | [768](docs/screens/sos-error-768.png) | [1440](docs/screens/sos-error-1440.png) |
| Срочная помощь | Успешная отправка → клиники | [`/clinics?state=success`](http://localhost:3000/clinics?state=success) | [375](docs/screens/sos-success-375.png) | [768](docs/screens/sos-success-768.png) | [1440](docs/screens/sos-success-1440.png) |
| Клиники | Успех | [`/clinics`](http://localhost:3000/clinics) | [375](docs/screens/clinics-success-375.png) | [768](docs/screens/clinics-success-768.png) | [1440](docs/screens/clinics-success-1440.png) |
| Клиники | Загрузка | [`/clinics?state=loading`](http://localhost:3000/clinics?state=loading) | [375](docs/screens/clinics-loading-375.png) | [768](docs/screens/clinics-loading-768.png) | [1440](docs/screens/clinics-loading-1440.png) |
| Клиники | Нет свободных клиник | [`/clinics?state=empty`](http://localhost:3000/clinics?state=empty) | [375](docs/screens/clinics-empty-375.png) | [768](docs/screens/clinics-empty-768.png) | [1440](docs/screens/clinics-empty-1440.png) |
| Клиники | Ошибка | [`/clinics?state=error`](http://localhost:3000/clinics?state=error) | [375](docs/screens/clinics-error-375.png) | [768](docs/screens/clinics-error-768.png) | [1440](docs/screens/clinics-error-1440.png) |

Форма SOS работает с локальными полями. У нее нет отдельной загрузки данных, а пустая форма соответствует состоянию до ввода. Успех отправки ведет на экран подбора. Если ввести описание, оно останется в текущей вкладке и появится над результатом. Прямая ссылка показывает пример без описания. В состоянии ошибки формы можно повторить поиск. При отсутствии клиник можно изменить условия.

Состояние A0 позволяет открыть SOS без карточки. Добавление питомца показывает демонстрационный пример с Бусей. Плановая запись, сохранение профиля, геолокация и настоящая связь с клиникой в эту работу не входят. Прототип КТ-1 остался по адресу [/kt1](http://localhost:3000/kt1).

## Проверки и снимки

Остановите сервер разработки сочетанием Ctrl+C. Playwright запускает отдельный сервер на порту 3100. Для первого запуска тестов нужен Chromium.

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Локальный запуск тестов обновляет 36 файлов в [docs/screens](docs/screens). Исходные адреса и проверка ширины описаны в [kt2.spec.ts](tests/e2e/kt2.spec.ts). В GitHub Actions снимки не перезаписываются. [Журнал решений](DECISIONS.md) содержит обоснование выбора макетов.

## Мой запуск (macOS)

1. Установлены Node 24.22.3 (установщик с nodejs.org) и git 2.50.1 (Command Line Tools).
2. `git clone https://github.com/kslominskaya-ai/vetnow.git`, затем `cd vetnow`.
3. `npm ci`, затем `npm run dev`, сайт открывается на http://localhost:3000.
4. Тесты: один раз `npx playwright install chromium`, затем `npm run test:e2e`.

### Трудности при запуске

- `npm run test:e2e` падает с ошибкой «Another next dev server is already running», если в этой же папке запущен `npm run dev`. Решение: остановить сервер (Ctrl+C), запустить тесты, потом снова `npm run dev`.
- npm предлагает обновиться до новой версии. Не обновляла, на запуск это не влияет.
- Ошибка сборки «Expression expected» в app/page.tsx из-за лишнего `</` при замене заголовка. Решение: проверить строку из ошибки и строку над ней.