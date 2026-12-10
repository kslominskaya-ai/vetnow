"use client";

import { useEffect, useState } from "react";
import { byWait, clinics } from "@/lib/clinics";
import { Button } from "./ui/button";
import { Action, Loading, Message, Page } from "./kit";

export default function Results({ state, pet, service }: {state?:string; pet?:string; service?:string}) {
  const [ready,setReady] = useState(false);
  const [all,expand] = useState(false);
  const [notice,show] = useState(false);
  const [description,read] = useState("");
  useEffect(()=>{
    setReady(true);
    if (new URLSearchParams(location.search).has("draft")) read(sessionStorage.getItem("vetnow-description") || "");
  },[]);
  const name = pet === "barsik" ? "Барсика" : pet === "guest" ? "питомца" : "Буси";
  const back = "/sos?pet=" + (pet === "barsik" || pet === "guest" ? pet : "busya");
  const matches = byWait(clinics).filter(c=>!service || service==="Первичный осмотр" ||
    c.tags.some(t=>t.toLowerCase().startsWith(service.toLowerCase())));
  const [first,...rest] = matches;
  const retryUrl = "/clinics?" + new URLSearchParams({pet:pet || "busya",service:service || ""});
  return <Page title={"клиники для " + name} back={back}>
    {state==="loading" ? <Loading /> : state==="error" ?
      <Message title="Не удалось загрузить клиники" text="Проверьте соединение и повторите поиск." href={retryUrl} action="Повторить поиск" /> :
      state==="empty" || !first ?
        <Message title="Свободных клиник рядом нет" text="Попробуйте убрать уточнение услуги или повторить поиск позже." href={back} action="Изменить условия поиска" /> :
      <>
        {description && <section className="grid gap-2">
          <h2 className="text-heading font-semibold">Описание для клиники</h2>
          <p className="wrap-anywhere">{description}</p>
        </section>}
        <h2 className="text-heading font-semibold">Быстрее всего примет</h2>
        <article className="grid gap-3 rounded-card bg-booking p-5 shadow-card">
          <h3 className="text-lead font-semibold capitalize">{first.name}</h3>
          <p className="text-title font-bold">До приема ≈ {first.minutes} мин</p>
          <p>{first.distance} от вас</p>
          <p>{first.status} · {first.price}</p>
          <div className="flex flex-wrap gap-2">{first.tags.map(t=><span className="rounded-control bg-glass px-3 py-1 text-caption" key={t}>{t}</span>)}</div>
        </article>
        <p className="text-caption text-secondary">Время включает дорогу и ожидание. Уточните доступность специалиста и оборудования по телефону.</p>
        {all && rest.map(c=><article key={c.name} className="grid gap-2 rounded-card bg-glass p-4 shadow-card">
          <h3 className="text-heading font-semibold capitalize">{c.name}</h3>
          <p>До приема ≈ {c.minutes} мин, {c.distance}</p>
          <p>{c.status} · {c.price}</p>
          <p className="text-caption">{c.tags.join(", ")}</p>
        </article>)}
        <footer className="mt-auto grid gap-3">
          {notice && <p role="status" className="rounded-card bg-urgent p-3">Это учебный пример. Звонок не совершается.</p>}
          <Button className="min-h-14 shadow-card" onClick={()=>show(!notice)}>Позвонить в {first.name[0].toUpperCase()+first.name.slice(1)}</Button>
          {rest.length>0 && <Button disabled={!ready} aria-expanded={all} className="min-h-14 bg-glass text-ink shadow-card hover:bg-surface" onClick={()=>expand(!all)}>
            {all ? "Свернуть список" : "Показать все "+matches.length+" клиники"}
          </Button>}
          <Action secondary href="/">На главную</Action>
        </footer>
      </>}
  </Page>;
}
