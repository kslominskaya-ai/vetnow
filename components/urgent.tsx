"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { byWait, clinics, validPhone, type Clinic } from "@/lib/clinics";

const titles = { list: "примут сейчас", detail: "клиника", form: "клиника", waiting: "запрос отправлен", done: "моя запись" };
type Screen = keyof typeof titles;

function Icon({ name }: { name: "back" | "system" | "clock" | "check" | "info" }) {
  return <img alt="" src={`/wire/${name}.svg`} />;
}

function Tags({ items, big = false }: { items: string[]; big?: boolean }) {
  return <div className={big ? "tags big" : "tags"}>{items.map(t => <span key={t}>{t}</span>)}</div>;
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="pair"><span>{label}</span><b>{value}</b></div>;
}

function Info({ children }: { children: React.ReactNode }) {
  return <div className="info"><Icon name="info" />{children}</div>;
}

function Location({ clinic }: { clinic: Clinic }) {
  const d = clinic.details;
  return <>
    {d && <Row label="адрес" value={d.address} />}
    <Row label={d ? "в пути" : "расстояние"} value={clinic.distance + (d ? ", " + d.travel : "")} />
  </>;
}

function Details({ clinic }: { clinic: Clinic }) {
  const d = clinic.details;
  return <>
    <div className="panel">
      <Row label="до приема" value={`около ${clinic.minutes} мин`} />
      <Location clinic={clinic} />
    </div>
    <small>врач на смене</small>
    <section className="doctor">
      <strong>{d?.doctor ?? clinic.status}</strong>
      {d && <><p className="free">свободна, может принять сейчас</p><small>опыт 8 лет, рейтинг 4,9</small></>}
    </section>
    {d && <>
      <small>с кем работает</small>
      <Tags big items={["кошки", "собаки", "кролики"]} />
      <small>с какими проблемами</small>
      <Tags big items={["травмы", "переломы", "раны"]} />
    </>}
    <p>доступно в клинике</p>
    <Tags items={d ? ["хирургия", "рентген", "УЗИ"] : clinic.tags} />
    <Row label="срочный прием" value={clinic.price} />
    <small>это цена осмотра, доплаты за срочность нет. стоимость анализов и процедур врач скажет в клинике</small>
  </>;
}

export default function Urgent() {
  const [screen, go] = useState<Screen>("list");
  const [clinic, choose] = useState(clinics[0]);
  const [origin, setOrigin] = useState<"list" | "detail">("list");
  const [phone, setPhone] = useState("+7 900 000 00 00");
  const [symptoms, describe] = useState("травма, началось только что. ведет себя как обычно");
  const [editing, edit] = useState(false);
  const [photo, attach] = useState<File | null>(null);
  const [error, fail] = useState(false);
  const [seconds, tick] = useState(252);
  const [notice, notify] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const waiting = screen === "waiting";
  const detail = screen === "detail" || screen === "form";
  const name = "«" + clinic.name + "»";

  useEffect(() => {
    window.scrollTo(0, 0);
    if (screen === "form") dialog.current?.showModal();
    else dialog.current?.close();
    if (!waiting) return;
    const interval = setInterval(() => tick(n => Math.max(n - 1, 0)), 1000);
    const response = setTimeout(() => go("done"), 10000);
    return () => { clearInterval(interval); clearTimeout(response); };
  }, [screen, waiting]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(""), 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  function request(c: Clinic, from: "list" | "detail") {
    choose(c);
    setOrigin(from);
    edit(false);
    fail(false);
    go("form");
  }
  function cancel() {
    attach(null);
    go("list");
    notify("Учебная запись отменена");
  }
  const call = (label: string) => <Button onClick={() => notify("Демоверсия. Звонок не совершается.")}>{label}</Button>;

  return <>
    <main className="phone">
      <div className="system" aria-hidden="true">9:41<Icon name="system" /></div>
      <header>
        <button aria-label="Назад" onClick={() => screen === "list" ? notify("Список клиник — начало демоверсии") : go("list")}><Icon name="back" /></button>
        <h1>{titles[screen]}{detail && " " + name}</h1>
      </header>
      {screen === "list" && <div className="stack">
        <div className="tabs"><button aria-pressed="true" onClick={() => notify("")}>список</button>
          <button onClick={() => notify("Карта недоступна в учебной версии")}>карта</button></div>
        <small>сначала клиники, где примут быстрее<br />рядом с ул. Примерная, 10</small>
        {byWait(clinics).map((c, i) => <article key={c.name}>
          <button className="summary" onClick={() => { choose(c); go("detail"); }}>
            <strong>{i === 0 && "клиника "}«{c.name}»</strong>
            <b>до приема ≈ {c.minutes} мин</b>
            <span className={c.details ? "free" : ""}>{c.status}</span>
            <span className="stats"><span>{c.distance}</span><span>{c.price}</span><span>рейтинг {c.rating}</span></span>
            <span className="tags">{c.tags.map(t => <span key={t}>{t}</span>)}</span>
          </button>
          <div className="actions">{call("позвонить")}<Button variant="outline" onClick={() => request(c, "list")}>записаться</Button></div>
        </article>)}
        <small>цена указана за срочный осмотр, доплат за срочность не будет</small>
      </div>}
      {detail && <div className="stack">
        <Details clinic={clinic} />
        <footer>{call("позвонить в клинику")}
          <Button variant="outline" onClick={() => request(clinic, "detail")}>отправить срочный запрос</Button>
        </footer>
      </div>}
      {waiting && <div className="stack result">
        <div className="symbol"><Icon name="clock" /></div>
        <h2>ждем ответа клиники</h2>
        <Row label="клиника" value={name} />
        <div className="panel stages">
          <span className="free">✓　запрос отправлен</span>
          <b className="free">✓　клиника получила запрос</b>
          <span>○　клиника рассматривает запрос</span>
          <span>○　прием подтвержден</span>
        </div>
        <Row label="до перенаправления" value={Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0")} />
        <Info>если за 5 минут клиника не ответит, отправим запрос в другую. вы можете позвонить в любой момент.</Info>
        <footer>{call("позвонить в клинику")}
          <Button variant="outline" onClick={() => go("list")}>выбрать другую клинику</Button>
          <button className="link danger" onClick={cancel}>отменить запрос</button>
        </footer>
      </div>}
      {screen === "done" && <div className="stack result done" aria-live="polite">
        <div className="symbol"><Icon name="check" /></div>
        <h2>{name} ждет вас</h2>
        <p>приезжайте до 17:40. {clinic.details ? "врач иванова а." : "клиника"} уже знает о Барсике</p>
        <div className="panel"><Location clinic={clinic} /><Row label="запись" value="№0123, срочный прием" /></div>
        <Info>возьмите переноску и ветпаспорт, если есть. не кормите до осмотра</Info>
        <footer><Button onClick={() => notify("Маршрут недоступен в демоверсии")}>построить маршрут</Button>
          <Button variant="outline" onClick={() => notify("Демоверсия. Звонок не совершается.")}>позвонить в клинику</Button>
          <button className="link" onClick={cancel}>не смогу приехать</button>
        </footer>
      </div>}
      <dialog ref={dialog} aria-labelledby="request" onCancel={() => go(origin)}>
        <form onSubmit={e => {
          e.preventDefault();
          if (!validPhone(phone)) return fail(true);
          tick(252);
          attach(null);
          go("waiting");
        }}>
          <h2 id="request">отправить срочный запрос в {name}</h2>
          <div className="panel pet">
            <div className="pair"><b>Барсик, кот</b><button type="button" className="link" onClick={() => edit(!editing)}>{editing ? "готово" : "изменить"}</button></div>
            {editing ? <textarea aria-label="Описание симптомов" value={symptoms} onChange={e => describe(e.target.value)} /> : <small>{symptoms}</small>}
          </div>
          <label>телефон для клиники *
            <input type="tel" autoComplete="off" value={phone} aria-invalid={error} onChange={e => { setPhone(e.target.value); fail(false); }} />
          </label>
          {error && <span role="alert" className="danger">Введите 11 цифр, начиная с +7 или 8</span>}
          <input ref={file} hidden type="file" accept="image/*" onChange={e => { attach(e.target.files?.[0] ?? null); e.target.value = ""; }} />
          <Button type="button" variant="outline" onClick={() => photo ? attach(null) : file.current?.click()}>{photo ? "убрать фото" : "добавить фото (по желанию)"}</Button>
          <Info>ответ ждем до 5 минут. включите уведомления, чтобы сразу узнать о решении клиники.</Info>
          <Button type="submit">отправить запрос</Button>
          <button type="button" className="link" onClick={() => go(origin)}>отмена</button>
        </form>
      </dialog>
      {notice && <div role="status">{notice}</div>}
    </main>
    <aside>Учебная версия Vetnow. Данные вымышлены, запись не отправляется. Используй тестовый номер.</aside>
  </>;
}
