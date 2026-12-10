# Vetnow. Правила интерфейса КТ-2

Версия от 10 декабря 2026 года. Источники — [UI Kit](https://www.figma.com/design/11ZTbpkF8ypoqFX0pvN2y8/Vetnow?node-id=925-11870), [Style Guide](https://www.figma.com/design/11ZTbpkF8ypoqFX0pvN2y8/Vetnow?node-id=925-13056), коллекции Vetnow / Primitives и Vetnow / Semantic. Разделы «Архив» исключены.

Главная следует [A2](https://www.figma.com/design/11ZTbpkF8ypoqFX0pvN2y8/Vetnow?node-id=929-5543), ее пустое состояние следует [A0](https://www.figma.com/design/11ZTbpkF8ypoqFX0pvN2y8/Vetnow?node-id=946-6340). Для [SOS и результата](https://www.figma.com/design/11ZTbpkF8ypoqFX0pvN2y8/Vetnow?node-id=1142-16935) используем структуру новой итерации без ИИ. Оформление этих двух экранов — адаптация в коде по текущим компонентам.

## Соответствие токенов

Значения заданы в @theme файла app/globals.css. Для текста указаны кегль и высота строки в пикселях.

| Токен CSS | Значение | Стиль или переменная в UI Kit |
|---|---|---|
| --color-canvas | #F0F2F5 | Neutral / Mist |
| --color-surface, --color-on-primary | #FFFFFF | Neutral / White |
| --color-ink | #1E212A | Neutral / Ink |
| --color-primary | #40434C | Neutral / Graphite, выбранное состояние |
| --color-primary-hover | #1E212A | Neutral / Ink |
| --color-secondary | #72747A | Neutral / Gray |
| --color-line | #E1E5EB | Neutral / Cloud |
| --color-silver | #BFC7D2 | Neutral / Silver |
| --color-booking | #DFE8CB | Sage / 100, Booking |
| --color-urgent | #E7DEF0 | Lilac / 100, Urgent Care |
| --color-accent | #634B82 | Lilac / 700 |
| --color-glass | #FFFFFF80 | Overlay / Glass |
| --color-black | #000000 | Neutral / Black |
| --scrim | #13131B с прозрачностью 8, 23, 0, 0, 51, 55% | Pet Card / Photo Scrim |
| --font-sans | Cygre | Book 400, Medium 500, SemiBold 600, Bold 700 |
| --text-display | 32 / 40 | Pet Card / Приветствие |
| --text-title | 24 / 32 | H1 / Смена адреса |
| --text-heading | 20 / 28 | Booking / заголовок |
| --text-lead | 18 / 26 | My Appointments Card |
| --text-body | 16 / 24 | Pet Card / подпись |
| --text-caption | 14 / 20 | Pet Chips / подпись |
| --text-note | 12 / 16 | Next Available Time |
| --text-status | 17 / 22 | Status Bar |
| --spacing | 4 px | Dimension / 4. Шаги 4, 8, 12, 16, 20, 24, 32 |
| --radius-card | 10 px | Radius / 10 |
| --radius-sheet | 32 px | Нижняя шторка H1 |
| --radius-control | 36 px | Tab Bar, Buttons |
| --shadow-card | 0 6px 20px #0000000F | Drop Shadow / Surface |
| --shadow-tab | 0 4px 12px #0000000F | Drop Shadow / Tab Default |
| --shadow-active | 0 6px 16px #0000002E | Drop Shadow / Tab Active |

## Сборка экранов

1. Использовать общие компоненты каркаса, поля, кнопки и сообщения. Для загрузки повторять геометрию будущего контента. Для ошибки дать повтор, для пустого списка — следующий шаг.
2. Главная на телефоне сохраняет композицию 390 px с полями 4 px. Начиная с 768 px размещать обзор и действия рядом. На широком экране ограничить ширину для чтения. Формы в одну колонку.
3. Оставлять одно основное действие на экране. Интерактивные элементы доступны с клавиатуры, подписи полей видимы.
4. Не добавлять произвольные цвета, размеры текста, скругления, тени или стандартные классы палитры. Если нужен новый стиль, сначала обновить токены и этот файл.
5. Не делать кликабельные div. Не обрезать важный текст фиксированной высотой. Не прятать переполнение всей страницы.
6. Не встраивать снимки экранов вместо компонентов. Не передавать симптомы сторонним сервисам. Не включать реальную геолокацию.

## Отличия от макетов

Cygre берется локально. Файлы шрифта не распространяются через публичный репозиторий. При отсутствии Cygre используется Arial с той же шкалой. Заголовки состояния ошибки используют Lilac / 700 и текст вместо нового красного цвета. На фото применен градиент без прогрессивного размытия. Плановая запись и разделы вне сценария показаны как демонстрационные. Исходный прототип КТ-1 изолирован на /kt1 со своей исторической темой. Он не входит в набор экранов КТ-2.

## Проверка активного элемента

У активной вкладки и выбранного питомца значение aria-current равно page. Фон Graphite, текст и активная иконка White. Стеклянные подложки Pet Chips и кнопки добавления располагаются отдельно от области нажатия, чтобы тень не расширяла ссылку. Кнопки отправки и раскрытия списка доступны после подключения обработчиков действий.
