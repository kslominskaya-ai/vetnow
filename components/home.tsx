"use client";

import { useEffect, useState } from "react";
import { findClinicById } from "@/lib/clinics";
import {
  fetchUrgentRequests,
  loadSessionInfo,
  statusLabels,
  type SessionInfo,
  type UrgentRequest,
} from "@/lib/requests";
import { getSupabase } from "@/lib/supabase";
import { Icon, Status, UiIcon } from "./kit";
import { Button } from "./ui/button";

function PetOverview({
  empty,
  barsik,
  address,
  open,
}: {
  empty: boolean;
  barsik: boolean;
  address: string;
  open: (name: string) => void;
}) {
  return (
    <div className="relative">
      <div
        className={
          empty || barsik
            ? "relative min-h-hero px-4 pt-16 pb-4"
            : "relative flex min-h-hero flex-col justify-between rounded-card px-4 pt-14 pb-5 text-surface shadow-card"
        }
      >
        {!empty && !barsik && (
          <>
            <img
              alt="Буся в коробке"
              src="/kit/busya.png"
              className="absolute inset-0 size-full rounded-card object-cover"
            />
            <div className="absolute inset-0 rounded-card bg-(image:--scrim)" />
          </>
        )}
        <header className="relative flex items-center justify-between gap-2">
          <button className="min-w-0 text-left" onClick={() => open("адрес")}>
            <span className="block text-caption">ищем клиники рядом с</span>
            <span className="flex items-center gap-1 text-heading font-semibold wrap-anywhere">
              {address || "укажите местоположение"}
              <Icon name={empty || barsik ? "darkdown" : "down"} />
            </span>
          </button>
          <button
            className="grid size-12 shrink-0 place-items-center rounded-control bg-surface shadow-card"
            aria-label="Уведомления"
            onClick={() => open("Новых уведомлений нет")}
          >
            <Icon name="bell" />
          </button>
        </header>
        {(empty || barsik) && (
          <img
            alt=""
            src={empty ? "/kit/welcome.png" : "/kit/barsik.png"}
            className="mx-auto my-1 h-32 w-37.5 object-contain"
          />
        )}
        <div className="relative grid gap-1.5">
          <h1 className="text-display font-bold">
            {empty ? "добавьте питомца" : barsik ? "Привет, Барсик!" : "Привет, Буся!"}
          </h1>
          <p className={empty ? "text-secondary" : ""}>
            {empty
              ? "сохраним его данные, чтобы не вводить их при каждой записи."
              : "как самочувствие?"}
          </p>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0">
        <Status />
      </div>

      {empty ? (
        <div className="relative mt-3 ml-2 h-16 w-[245px]">
          <img
            alt=""
            src="/kit/glass.svg"
            className="pointer-events-none absolute -top-[14px] -left-[12px] max-w-none"
          />
          <img
            alt=""
            src="/kit/connected.svg"
            className="pointer-events-none absolute -top-[6px] -left-[12px] max-w-none"
          />
          <a
            href="/"
            className="relative flex h-16 w-[245px] items-center justify-between pr-5 pl-6 text-surface"
          >
            <span className="relative -translate-y-[1.5px] leading-none">добавить питомца</span>
            <span className="relative">
              <Icon name="add" />
            </span>
          </a>
        </div>
      ) : (
        <nav
          aria-label="Питомцы"
          className="relative mt-3 ml-2 flex h-16 w-chip items-center justify-between px-2 text-caption"
        >
          <img
            alt=""
            src="/kit/chips.svg"
            className="pointer-events-none absolute -top-[14px] -left-[12px] max-w-none"
          />
          {["Барсик", "Буся"].map((name, i) => (
            <a
              key={name}
              href={i ? "/" : "/?pet=barsik"}
              aria-current={barsik === !i ? "page" : undefined}
              className="relative flex h-12 items-center gap-2 rounded-control bg-surface pr-4 pl-1.5 aria-[current=page]:bg-primary aria-[current=page]:text-surface"
            >
              <img alt="" className="size-8 rounded-control object-cover" src={i ? "/kit/cat.png" : "/kit/barsik.png"} />
              <span className="-translate-y-[1.5px] leading-none">{name}</span>
            </a>
          ))}
          <button
            className="relative grid size-12 place-items-center rounded-control bg-surface"
            aria-label="Добавить питомца"
            onClick={() => open("В этой версии доступны Буся и Барсик")}
          >
            <Icon name="plus" />
          </button>
        </nav>
      )}
    </div>
  );
}

function Care({ empty, sos, open }: { empty: boolean; sos: string; open: (s: string) => void }) {
  return (
    <div className="grid grid-cols-3 gap-1">
      <button
        disabled={empty}
        onClick={() => open("В этой версии доступна срочная помощь")}
        className="col-span-2 flex min-h-action justify-between gap-1 rounded-card bg-booking p-3 text-left disabled:bg-glass disabled:text-secondary"
      >
        <span className="flex flex-col justify-between py-1 pl-1">
          <span className="text-heading font-semibold">
            записаться
            <br />к врачу
          </span>
          {empty ? (
            <span className="text-caption">сначала добавьте питомца</span>
          ) : (
            <span>
              <span className="block text-note text-secondary">ближайшее время</span>
              сегодня, 16:00
            </span>
          )}
        </span>
        <span className="flex w-14 shrink-0 flex-col items-center justify-between rounded-control bg-glass p-1 pb-4 shadow-card">
          <span className="grid size-12 place-items-center rounded-control bg-surface shadow-card">
            <Icon name="paw" />
          </span>
          {!empty && <Icon name="direction" />}
          <Icon name="destination" />
        </span>
      </button>
      <a
        href={sos}
        className="flex flex-col items-center justify-between rounded-card bg-urgent pt-5 pb-2 text-center text-lead"
      >
        срочная
        <br />
        помощь
        <span className="grid size-16 place-items-center rounded-control bg-glass shadow-card">
          <span className="grid size-12 place-items-center rounded-control bg-surface shadow-card">
            <Icon name="sos" />
          </span>
        </span>
      </a>
    </div>
  );
}

export default function Home({ empty, barsik }: { empty: boolean; barsik: boolean }) {
  const [message, open] = useState("");
  const [address, save] = useState(empty ? "" : "ул. Строителей, 10");
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [latestRequest, setLatestRequest] = useState<UrgentRequest | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      const { session: info } = await loadSessionInfo();
      if (!active) return;
      setSession(info);
      if (info && info.profile.role === "owner") {
        const { data } = await fetchUrgentRequests();
        if (active && data.length > 0) setLatestRequest(data[0]);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function signOut() {
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
    setSession(null);
    setLatestRequest(null);
  }

  const sos = empty ? "/sos?pet=guest" : barsik ? "/clinics?pet=barsik" : "/clinics?pet=busya";
  const latestClinicName = latestRequest
    ? findClinicById(latestRequest.clinic_id)?.name || `клиника #${latestRequest.clinic_id}`
    : "";

  return (
    <div className="min-h-dvh bg-canvas py-2 md:py-6">
      {/* Компактная строка статуса аккаунта над экраном приложения (не ломает композицию A2) */}
      <div className="mx-auto mb-3 flex h-11 w-full max-w-phone items-center justify-between gap-2 rounded-control bg-surface px-4 text-note shadow-card">
        {session ? (
          <>
            <span className="-translate-y-[1px] truncate leading-none text-ink">
              {session.email} ({session.profile.role === "admin" ? "админ" : "владелец"})
            </span>
            <div className="flex shrink-0 items-center gap-2">
              {session.profile.role === "admin" && (
                <a
                  href="/clinic"
                  className="-translate-y-[1px] font-semibold leading-none text-accent underline"
                >
                  кабинет
                </a>
              )}
              <button
                type="button"
                onClick={signOut}
                className="-translate-y-[1px] font-medium leading-none text-secondary hover:text-ink"
              >
                выйти
              </button>
            </div>
          </>
        ) : (
          <>
            <span className="-translate-y-[1px] leading-none text-secondary">
              вы не вошли в аккаунт
            </span>
            <a
              href="/login"
              className="inline-flex h-7 items-center justify-center rounded-control bg-primary px-3.5 font-semibold text-on-primary"
            >
              <span className="-translate-y-[1px] leading-none">войти</span>
            </a>
          </>
        )}
      </div>

      {/* Точная композиция экрана A2 / A0 / A10m из Figma (390px) */}
      <main className="mx-auto grid w-full max-w-phone gap-3 p-1 md:rounded-[36px] md:bg-canvas md:shadow-active">
        <PetOverview {...{ empty, barsik, address, open }} />

        <div className="grid gap-2.5">
          <Care {...{ empty, sos, open }} />

          <a
            href={session?.profile.role === "admin" ? "/clinic" : "/requests"}
            className="flex min-h-visit items-center gap-3 rounded-card bg-glass px-5 py-3 text-left shadow-card hover:bg-surface"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-control bg-surface shadow-card">
              {latestRequest?.status === "pending" ? (
                <UiIcon name="clock" className="size-5 text-accent" />
              ) : latestRequest?.status === "confirmed" ? (
                <UiIcon name="check" className="size-5 text-ink" />
              ) : (
                <Icon name="calendar" />
              )}
            </span>
            <span className="grid flex-1 gap-0.5">
              {session?.profile.role === "admin" ? (
                <>
                  <span className="text-lead font-medium">кабинет клиники</span>
                  <span className="text-caption text-secondary">входящие запросы вашей клиники</span>
                </>
              ) : latestRequest ? (
                <>
                  <span className="text-lead font-medium">
                    {latestRequest.status === "confirmed"
                      ? `${latestClinicName} ждёт вас`
                      : latestRequest.status === "declined"
                        ? `${latestClinicName}, отказ`
                        : `«${latestClinicName}», ждём ответ`}
                  </span>
                  <span className="text-caption text-secondary">
                    {latestRequest.pet_name}, {statusLabels[latestRequest.status]}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-lead">записей пока нет</span>
                  <span className="text-caption text-secondary">здесь появится ваша запись</span>
                </>
              )}
            </span>
            <Icon name="right" />
          </a>

          <nav
            aria-label="Разделы"
            className="relative mx-auto mt-2 flex h-[88px] w-full max-w-tabs items-center justify-between px-2"
          >
            <svg
              aria-hidden
              viewBox="0 0 350 88"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 size-full drop-shadow-[0_6px_20px_rgba(0,0,0,0.06)]"
            >
              <path
                d="M44 0 C61 0 74 7 81 18 C85 24 90 24 94 18 C101 7 114 0 131.3 0 C148.6 0 161.5 7 168.5 18 C172.5 24 177.5 24 181.5 18 C188.5 7 201.4 0 218.7 0 C236 0 249 7 256 18 C260 24 265 24 269 18 C276 7 289 0 306 0 A44 44 0 0 1 306 88 C289 88 276 81 269 70 C265 64 260 64 256 70 C249 81 236 88 218.7 88 C201.4 88 188.5 81 181.5 70 C177.5 64 172.5 64 168.5 70 C161.5 81 148.6 88 131.3 88 C114 88 101 81 94 70 C90 64 85 64 81 70 C74 81 61 88 44 88 A44 44 0 0 1 44 0 Z"
                fill="rgba(255,255,255,0.62)"
              />
            </svg>
            <a
              href="/"
              aria-label="Главная"
              aria-current="page"
              className="relative z-1 grid size-18 place-items-center rounded-control bg-primary shadow-active"
            >
              <Icon name="home" />
            </a>
            <a
              href={session?.profile.role === "admin" ? "/clinic" : "/requests"}
              aria-label="Записи"
              className="relative z-1 grid size-18 place-items-center rounded-control bg-surface shadow-tab"
            >
              <Icon name="dates" />
            </a>
            <button
              type="button"
              aria-label="Питомцы"
              onClick={() => open("Этот раздел пока недоступен в учебной версии")}
              className="relative z-1 grid size-18 place-items-center rounded-control bg-surface shadow-tab"
            >
              <Icon name="pets" />
            </button>
            <a
              href="/login"
              aria-label="Профиль"
              className="relative z-1 grid size-18 place-items-center rounded-control bg-surface shadow-tab"
            >
              <Icon name="profile" />
            </a>
          </nav>
          <div className="mx-auto mt-1 mb-1 h-1.5 w-34 rounded-control bg-black" />
        </div>

        {message && (
          <dialog
            open
            className="fixed inset-0 z-10 m-auto w-full max-w-phone rounded-sheet bg-canvas p-5 text-ink shadow-active"
          >
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (message === "адрес")
                  save(String(new FormData(e.currentTarget).get("address")).trim());
                open("");
              }}
            >
              <h2 className="text-title font-semibold">
                {message === "адрес" ? "где искать клиники" : message}
              </h2>
              {message === "адрес" && (
                <label className="grid gap-2 text-caption text-secondary">
                  адрес для поиска
                  <input
                    required
                    name="address"
                    defaultValue={address}
                    maxLength={70}
                    className="w-full rounded-control bg-surface p-4 text-body text-ink"
                  />
                </label>
              )}
              <Button>{message === "адрес" ? "сохранить адрес" : "понятно"}</Button>
              {message === "адрес" && (
                <button type="button" onClick={() => open("")} className="text-caption text-secondary">
                  отмена
                </button>
              )}
            </form>
          </dialog>
        )}
      </main>
    </div>
  );
}
