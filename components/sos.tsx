"use client";

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Page } from "./kit";

const options = ["Первичный осмотр", "УЗИ", "Рентген", "Хирург"];

export default function Sos({ pet, state }: {pet?:string; state?:string}) {
  const [ready,setReady] = useState(false);
  useEffect(()=>setReady(true),[]);
  const [patient,setPatient] = useState(pet || "busya");
  const [description,setDescription] = useState(state === "error" || state === "filled" ? "Упал со шкафа, хромает на лапу." : "");
  const [service,setService] = useState("");
  const [failed,retry] = useState(state === "error");
  const [show,setShow] = useState(false);
  const guest = patient === "guest";
  const barsik = patient === "barsik";
  const back = guest ? "/?state=empty" : barsik ? "/?pet=barsik" : "/";
  function search() {
    const params = new URLSearchParams({pet: patient, state:"success"});
    if (service) params.set("service",service);
    if (description.trim()) {
      sessionStorage.setItem("vetnow-description",description.trim());
      params.set("draft","1");
    } else sessionStorage.removeItem("vetnow-description");
    window.location.assign("/clinics?" + params);
  }
  return <Page title="срочная помощь" back={back}>
    <form action="/clinics" className="flex flex-1 flex-col gap-5" onSubmit={e=>{e.preventDefault();search();}}>
      <label className="flex items-center justify-between gap-2 text-caption">Питомец
        <select value={patient} onChange={e=>setPatient(e.target.value)} className="rounded-control bg-surface px-4 py-3 shadow-tab">
          <option value="busya">Буся, кошка</option>
          <option value="barsik">Барсик, кот</option>
          <option value="guest">Без карточки</option>
        </select>
      </label>
      <section className="grid gap-3 rounded-card bg-glass p-4 shadow-card">
        <label htmlFor="symptoms" className="text-heading font-semibold">
          {guest ? "Что случилось?" : barsik ? "Что случилось с Барсиком?" : "Что случилось с Бусей?"}
        </label>
        <textarea id="symptoms" value={description} onChange={e=>{setDescription(e.target.value);retry(false);}}
          rows={4} maxLength={500} placeholder="Опишите, что произошло"
          className="w-full resize-y rounded-card bg-surface p-4 placeholder:text-secondary" />
        <p className="text-caption text-secondary">Необязательно. Для поиска можно оставить поле пустым.</p>
      </section>
      <section className="grid gap-3">
        <h2 className="text-heading font-semibold">Знаете, какая помощь нужна?</h2>
        <Button type="button" className="min-h-14 bg-urgent text-ink shadow-card hover:bg-surface" aria-expanded={show} onClick={()=>setShow(!show)}>
          {service || "Указать услугу или специалиста"}
        </Button>
        {show && <div className="flex flex-wrap gap-2">
          {options.map(item=><Button type="button" key={item} aria-pressed={service===item}
            className="bg-surface text-ink hover:bg-booking aria-pressed:bg-booking"
            onClick={()=>{setService(service===item?"":item);setShow(false);}}>{item}</Button>)}
          <button type="button" className="p-3 underline" onClick={()=>{setService("");setShow(false);}}>Не уточнять</button>
        </div>}
        <p className="text-caption text-secondary">Только если уже знаете. Для первичного осмотра ничего выбирать не нужно.</p>
      </section>
      <div className="mt-auto grid gap-3">
        {failed && <div role="alert" className="rounded-card bg-urgent p-4 text-accent">
          <h2 className="text-lead font-semibold">Не удалось начать поиск</h2>
          <p>Описание сохранено в форме. Проверьте соединение и повторите поиск.</p>
        </div>}
        <Button disabled={!ready} type="submit" className="min-h-14 shadow-card">
          {failed ? "Повторить поиск" : description.trim() ? "Найти клиники" : "Найти клиники без описания"}
        </Button>
        <p className="text-center text-note text-secondary">Учебная версия. Описание остается в этой вкладке.</p>
      </div>
    </form>
  </Page>;
}
