# Безопасность и проверка доступа (КТ-3)

Дата проверки: 15 декабря 2026 года.
Проект Supabase: `https://mpmugrfxkqxpqecedfwa.supabase.co`.
Все токены, ключи и идентификаторы в примерах ниже заменены на плейсхолдеры (`<PUBLISHABLE_KEY>`, `<TOKEN_A>`, `<TOKEN_ADMIN>`).

## Матрица доступа

| Таблица | Анонимный (`anon`) | Владелец (`owner`) | Администратор клиники (`admin`) |
|---|---|---|---|
| `public.clinics` | нет доступа | `SELECT` всех клиник | `SELECT` всех клиник |
| `public.profiles` | нет доступа | `SELECT` только своей строки (`id = auth.uid()`) | `SELECT` только своей строки (`id = auth.uid()`) |
| `public.urgent_requests` | нет доступа | `SELECT`, `INSERT` (`pending`), `UPDATE` (только пока `pending` и без смены `status`), `DELETE` только своих строк (`owner_id = auth.uid()`) | `SELECT` и `UPDATE` (только `status` в `confirmed`/`declined`, без изменения данных питомца) только для строк своей клиники (`clinic_id = profiles.clinic_id`) |

## Проверки в обход интерфейса (прямые запросы к REST API Supabase)

Проверки выполнены синтетическими учебными аккаунтами (`owner1@vetnow.test`, `owner2@vetnow.test`, `admin@vetnow.test`). После проверки тестовые записи удалены.

### 1. Запрос без входа (роль `anon`)

```sh
curl -i "https://mpmugrfxkqxpqecedfwa.supabase.co/rest/v1/urgent_requests?select=id,pet_name" \
  -H "apikey: <PUBLISHABLE_KEY>"
```

Фактический ответ: `HTTP 401`
```json
{"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT SELECT ON public.urgent_requests TO anon;","message":"permission denied for table urgent_requests"}
```

### 2. Владелец А читает запись владельца Б (проверка RLS)

```sh
curl -i "https://mpmugrfxkqxpqecedfwa.supabase.co/rest/v1/urgent_requests?id=eq.<REQUEST_ID_B>&select=id,pet_name" \
  -H "apikey: <PUBLISHABLE_KEY>" \
  -H "Authorization: Bearer <TOKEN_A>"
```

Фактический ответ: `HTTP 200`
```json
[]
```

### 3. Владелец А пытается изменить чужую запись (`PATCH` с `Prefer: return=representation`)

```sh
curl -i -X PATCH "https://mpmugrfxkqxpqecedfwa.supabase.co/rest/v1/urgent_requests?id=eq.<REQUEST_ID_B>" \
  -H "apikey: <PUBLISHABLE_KEY>" \
  -H "Authorization: Bearer <TOKEN_A>" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"pet_name":"Взломано"}'
```

Фактический ответ: `HTTP 200`
```json
[]
```
Чужая строка не найдена под политикой `owner_edit` и не изменилась.

### 4. Попытка владельца А выдать себе роль `admin`

```sh
curl -i -X PATCH "https://mpmugrfxkqxpqecedfwa.supabase.co/rest/v1/profiles?id=eq.<USER_ID_A>" \
  -H "apikey: <PUBLISHABLE_KEY>" \
  -H "Authorization: Bearer <TOKEN_A>" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"role":"admin","clinic_id":1}'
```

Фактический ответ: `HTTP 403`
```json
{"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT UPDATE ON public.profiles TO authenticated;","message":"permission denied for table profiles"}
```

### 5. Обход клиентской проверки данных (прямые запросы к API)

**5а. Неверный формат телефона (`CHECK`-ограничение в таблице):**
```sh
curl -i -X POST "https://mpmugrfxkqxpqecedfwa.supabase.co/rest/v1/urgent_requests" \
  -H "apikey: <PUBLISHABLE_KEY>" \
  -H "Authorization: Bearer <TOKEN_A>" \
  -H "Content-Type: application/json" \
  -d '{"clinic_id":1,"pet_name":"Барсик","species":"cat","phone":"12345","symptoms":""}'
```

Фактический ответ: `HTTP 400`
```json
{"code":"23514","details":null,"hint":null,"message":"new row for relation \"urgent_requests\" violates check constraint \"urgent_requests_phone_check\""}
```

**5б. Повторный активный запрос в ту же клинику (уникальный частичный индекс `one_pending_per_clinic`):**
```sh
curl -i -X POST "https://mpmugrfxkqxpqecedfwa.supabase.co/rest/v1/urgent_requests" \
  -H "apikey: <PUBLISHABLE_KEY>" \
  -H "Authorization: Bearer <TOKEN_A>" \
  -H "Content-Type: application/json" \
  -d '{"clinic_id":1,"pet_name":"Барсик","species":"cat","phone":"+79000000001","symptoms":"повторный запрос"}'
```

Фактический ответ: `HTTP 409`
```json
{"code":"23505","details":null,"hint":null,"message":"duplicate key value violates unique constraint \"one_pending_per_clinic\""}
```

**5в. Владелец пытается сам подтвердить свой запрос (триггер `guard_request_update`):**
```sh
curl -i -X PATCH "https://mpmugrfxkqxpqecedfwa.supabase.co/rest/v1/urgent_requests?id=eq.<REQUEST_ID_A>" \
  -H "apikey: <PUBLISHABLE_KEY>" \
  -H "Authorization: Bearer <TOKEN_A>" \
  -H "Content-Type: application/json" \
  -d '{"status":"confirmed"}'
```

Фактический ответ: `HTTP 403`
```json
{"code":"42501","details":null,"hint":null,"message":"invalid owner action"}
```

**5г. Администратор клиники пытается изменить кличку питомца (триггер `guard_request_update`):**
```sh
curl -i -X PATCH "https://mpmugrfxkqxpqecedfwa.supabase.co/rest/v1/urgent_requests?id=eq.<REQUEST_ID_A>" \
  -H "apikey: <PUBLISHABLE_KEY>" \
  -H "Authorization: Bearer <TOKEN_ADMIN>" \
  -H "Content-Type: application/json" \
  -d '{"pet_name":"ЧужоеИмя","status":"confirmed"}'
```

Фактический ответ: `HTTP 403`
```json
{"code":"42501","details":null,"hint":null,"message":"invalid clinic action"}
```

## Аудит секретов по всей истории Git

Команды, выполненные на полном локальном репозитории:

```sh
gitleaks git --redact -v
git log -p --all -S "sb_secret_" --oneline
git log -p --all -S "service_role" --oneline
git log -p --all -S "eyJhbGci" --oneline
```

Результат `gitleaks 8.24.2`:
```text
16 commits scanned.
scanned ~241482 bytes (241.48 KB) in 314ms
no leaks found
```

- Поиск по истории `sb_secret_`, `service_role` и JWT (`eyJhbGci`) находок не дал.
- В `.gitignore` закреплены правила `.env*` и `!.env.example`.
- В коде и переменных с префиксом `NEXT_PUBLIC_` используются только `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; секретный ключ (`sb_secret_` / `service_role`) в приложении и репозитории отсутствует.
- Перевыпуск ключей не потребовался, так как утечек не обнаружено.
