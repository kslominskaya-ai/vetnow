"use client";

import { useState } from "react";
import { Icon, Status } from "./kit";
import { Button } from "./ui/button";

function PetOverview({ empty, barsik, address, open }: {
  empty: boolean; barsik: boolean; address: string; open: (name:string) => void;
}) {
  return <div className="relative">
    <div className={empty || barsik ? "relative min-h-hero px-4 pt-18" : "relative flex min-h-hero flex-col justify-between rounded-card px-4 pt-15 pb-5 text-surface shadow-card"}>
      {!empty && !barsik && <>
        <img alt="Буся в коробке" src="/kit/busya.png" className="absolute inset-0 size-full rounded-card object-cover" />
        <div className="absolute inset-0 rounded-card bg-(image:--scrim)" />
      </>}
      <header className="relative flex items-center justify-between gap-2">
        <button className="min-w-0 text-left" onClick={() => open("адрес")}>
          <span className="block text-caption">ищем клиники рядом с</span>
          <span className="flex items-center gap-1 text-heading font-semibold wrap-anywhere">
            {address || "укажите местоположение"}<Icon name={empty || barsik ? "darkdown" : "down"} />
          </span>
        </button>
        <button className="grid size-12 shrink-0 place-items-center rounded-control bg-surface shadow-card" aria-label="Уведомления" onClick={() => open("Новых уведомлений нет")}><Icon name="bell" /></button>
      </header>
      {(empty || barsik) && <img alt="" src={empty ? "/kit/welcome.png" : "/kit/barsik.png"} className="mx-auto my-1 h-32 w-37.5 object-contain" />}
      <div className="relative grid gap-2">
        <h1 className="text-display font-bold">{empty ? "добавьте питомца" : barsik ? "Привет, Барсик!" : "Привет, Буся!"}</h1>
        <p className={empty ? "text-secondary" : ""}>{empty ? "сохраним его данные, чтобы не вводить их при каждой записи." : "как самочувствие?"}</p>
      </div>
    </div>
    <Status />
    {empty ? <div className="relative mt-3 ml-2 h-16 w-61">
      <img alt="" src="/kit/glass.svg" className="absolute top-1/2 left-1/2 max-w-none -translate-1/2 pointer-events-none" />
      <img alt="" src="/kit/connected.svg" className="absolute top-1/2 left-1/2 max-w-none -translate-1/2 pointer-events-none" />
      <a href="/" className="relative flex h-16 w-61 justify-between items-center px-6 text-surface"><span className="relative">добавить питомца</span><span className="relative"><Icon name="add" /></span>
    </a></div> : <nav aria-label="Питомцы" className="relative mt-3 ml-2 flex h-16 w-chip items-center justify-between px-2 text-caption">
      <img alt="" src="/kit/chips.svg" className="absolute top-1/2 left-1/2 max-w-none -translate-1/2 pointer-events-none" />
      {["Барсик","Буся"].map((name,i) => <a key={name} href={i ? "/" : "/?pet=barsik"} aria-current={barsik === !i ? "page" : undefined}
        className="relative flex h-12 items-center gap-2 rounded-control bg-surface pr-4 pl-1.5 aria-[current=page]:bg-primary aria-[current=page]:text-surface">
        <img alt="" className="size-8" src={i ? "/kit/cat.png" : "/kit/barsik.png"} />{name}
      </a>)}
      <button className="relative grid size-12 place-items-center rounded-control bg-surface" aria-label="Добавить питомца" onClick={() => open("В демоверсии доступны Буся и Барсик")}><Icon name="plus" /></button>
    </nav>}
  </div>;
}

function Care({ empty, sos, open }: { empty:boolean; sos:string; open:(s:string)=>void }) {
  return <div className="grid grid-cols-3 gap-1">
    <button disabled={empty} onClick={() => open("В этой версии доступна срочная помощь")}
      className="col-span-2 flex min-h-action justify-between gap-1 rounded-card bg-booking p-3 text-left disabled:bg-glass disabled:text-secondary">
      <span className="flex flex-col justify-between py-1 pl-1">
        <span className="text-heading font-semibold">записаться<br />к врачу</span>
        {empty ? <span className="text-caption">сначала добавьте питомца</span> : <span><span className="block text-note text-secondary">ближайшее время</span>сегодня, 16:00</span>}
      </span>
      <span className="flex w-14 shrink-0 flex-col items-center justify-between rounded-control bg-glass p-1 pb-4 shadow-card">
        <span className="grid size-12 place-items-center rounded-control bg-surface shadow-card"><Icon name="paw" /></span>
        {!empty && <Icon name="direction" />}<Icon name="destination" />
      </span>
    </button>
    <a href={sos} className="flex flex-col items-center justify-between rounded-card bg-urgent pt-5 pb-2 text-center text-lead">
      срочная<br />помощь
      <span className="grid size-16 place-items-center rounded-control bg-glass shadow-card"><span className="grid size-12 place-items-center rounded-control bg-surface shadow-card"><Icon name="sos" /></span></span>
    </a>
  </div>;
}

export default function Home({ empty, barsik }: {empty:boolean;barsik:boolean}) {
  const [message,open] = useState("");
  const [address,save] = useState(empty ? "" : "ул. Строителей, 10");
  const sos = barsik ? "/sos?pet=barsik" : empty ? "/sos?pet=guest" : "/sos";
  return <main className="mx-auto grid max-w-phone gap-3 p-1 md:min-h-dvh md:max-w-wide md:grid-cols-2 md:items-center md:content-center md:gap-6 md:p-6">
    <PetOverview {...{empty,barsik,address,open}} />
    <div className="grid gap-2.5">
      <Care {...{empty,sos,open}} />
      <button onClick={() => open("Записей пока нет")} className="flex min-h-visit items-center gap-3 rounded-card bg-glass px-6 text-left shadow-card">
        <span className="grid size-12 shrink-0 place-items-center rounded-control bg-surface shadow-card"><Icon name="calendar" /></span>
        <span className="grid flex-1 gap-1 text-lead">записей пока нет<span className="text-caption text-secondary">здесь появится ваша запись</span></span>
        <Icon name="right" />
      </button>
      <nav aria-label="Разделы" className="mx-auto mt-3 flex w-full max-w-tabs justify-between rounded-control bg-glass p-2 shadow-card">
        {["Главная","Записи","Питомцы","Профиль"].map((t,i) => <button key={t} aria-label={t} aria-current={i===0?"page":undefined}
          onClick={() => i ? open(i===1 ? "Записей пока нет" : "Этот раздел пока недоступен") : window.scrollTo(0,0)}
          className="grid size-18 place-items-center rounded-control bg-surface shadow-tab aria-[current=page]:bg-primary aria-[current=page]:shadow-active">
          <Icon name={["home","dates","pets","profile"][i]} />
        </button>)}
      </nav>
      <div className="mx-auto mt-1 h-1.5 w-34 rounded-control bg-black md:hidden" />
    </div>
    {message && <dialog open className="fixed inset-0 z-10 m-auto w-full max-w-phone rounded-sheet bg-canvas p-5 text-ink shadow-active">
      <form className="grid gap-4" onSubmit={e=>{e.preventDefault();if(message==="адрес")save(String(new FormData(e.currentTarget).get("address")).trim());open("");}}>
        <h2 className="text-title font-semibold">{message==="адрес"?"где искать клиники":message}</h2>
        {message==="адрес" && <label>Адрес для поиска<input required name="address" defaultValue={address} maxLength={70} className="mt-2 w-full rounded-control bg-surface p-4" /></label>}
        <Button>{message==="адрес"?"сохранить адрес":"понятно"}</Button>
        {message==="адрес" && <button type="button" onClick={()=>open("")}>отмена</button>}
      </form>
    </dialog>}
  </main>;
}
