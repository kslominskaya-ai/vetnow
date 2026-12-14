"use client";

import { useEffect, useState } from "react";
import { byWait, clinics as presetClinics, mergeDbClinics, type Clinic } from "@/lib/clinics";
import { fetchDbClinics, loadSessionInfo, type SessionInfo } from "@/lib/requests";
import { Action, ConnectedRow, Loading, Message, Page, UiIcon } from "./kit";

const filterOptions = ["первичный осмотр", "рентген", "УЗИ", "хирургия", "стационар"];

function ClinicDetailsPanel({ clinic, onWhite = false }: { clinic: Clinic; onWhite?: boolean }) {
  const blockBg = onWhite ? "bg-canvas" : "bg-surface";
  return (
    <div className="grid gap-3 pt-2 text-caption">
      <div className="grid gap-1.5">
        <p className="font-semibold text-ink">кто примет</p>
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-card bg-urgent p-3">
          <div>
            <p className="font-semibold text-ink">{clinic.details.doctor}</p>
            <p className="text-note text-secondary">{clinic.details.doctorRole}</p>
          </div>
          <span className="inline-flex h-7 items-center justify-center rounded-control bg-surface px-3 text-note font-medium text-ink">
            <span className="-translate-y-[1px] leading-none">{clinic.details.experience}</span>
          </span>
        </div>
      </div>

      <div className="grid gap-1.5">
        <p className="font-semibold text-ink">о клинике</p>
        <dl className={`grid gap-2.5 rounded-card ${blockBg} p-3`}>
          <div>
            <dt className="text-note text-secondary">адрес</dt>
            <dd className="text-body text-ink">{clinic.details.address}</dd>
          </div>
          <div>
            <dt className="text-note text-secondary">время до приёма</dt>
            <dd className="text-body text-ink">
              {clinic.details.travel}, {clinic.details.wait}
            </dd>
          </div>
          <div>
            <dt className="text-note text-secondary">кого принимает</dt>
            <dd className="text-body text-ink">{clinic.details.animals}</dd>
          </div>
          <div>
            <dt className="text-note text-secondary">стоимость</dt>
            <dd className="text-body text-ink">{clinic.details.examNote}</dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-1.5">
        <p className="font-semibold text-ink">возможности клиники</p>
        <div className="flex flex-wrap gap-1.5 rounded-control bg-glass p-1.5">
          {clinic.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex h-8 items-center justify-center rounded-control bg-booking px-3 text-note font-medium text-ink"
            >
              <span className="-translate-y-[1px] leading-none">{tag}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Results({
  state,
  pet,
  service,
}: {
  state?: string;
  pet?: string;
  service?: string;
}) {
  const [selectedPet, setSelectedPet] = useState(pet === "barsik" ? "barsik" : "busya");
  const [selectedService, setSelectedService] = useState(service || "");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [callNotice, setCallNotice] = useState<string | null>(null);

  const [session, setSession] = useState<SessionInfo | null>(null);
  const [items, setItems] = useState<Clinic[]>(byWait(presetClinics));
  const [loadingDb, setLoadingDb] = useState(!state);
  const [dbError, setDbError] = useState<string | null>(null);
  const [dbConfigured, setDbConfigured] = useState(false);

  useEffect(() => {
    if (state) {
      setLoadingDb(false);
      return;
    }
    let active = true;
    async function load() {
      const { session: info, configured } = await loadSessionInfo();
      if (!active) return;
      setSession(info);
      setDbConfigured(configured);
      if (configured && info) {
        const { data, error } = await fetchDbClinics();
        if (!active) return;
        if (error) {
          setDbError(error);
        } else if (data.length > 0) {
          setItems(mergeDbClinics(data));
        }
      }
      setLoadingDb(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [state]);

  const back = selectedPet === "barsik" ? "/?pet=barsik" : "/";
  const matches = byWait(items).filter(
    (c) =>
      !selectedService ||
      selectedService.toLowerCase() === "первичный осмотр" ||
      c.tags.some((t) => t.toLowerCase().includes(selectedService.toLowerCase()))
  );
  const [first, ...rest] = matches;
  const retryUrl = "/clinics?" + new URLSearchParams({ pet: selectedPet });

  function requestHref(clinicId: number) {
    return `/sos?clinic=${clinicId}&pet=${selectedPet}`;
  }

  return (
    <Page
      title="срочная помощь"
      back={back}
      right={
        <a
          href={session?.profile.role === "admin" ? "/clinic" : "/requests"}
          className="inline-flex h-10 items-center justify-center rounded-control bg-surface px-3.5 text-note font-medium text-ink shadow-card"
        >
          <span className="-translate-y-[1px] leading-none">
            {session?.profile.role === "admin" ? "кабинет" : "записи"}
          </span>
        </a>
      }
    >
      {state === "loading" || loadingDb ? (
        <Loading text="загружаем список клиник…" />
      ) : state === "error" || dbError ? (
        <Message
          title="не удалось загрузить клиники"
          text={dbError || "проверьте подключение к интернету и попробуйте снова."}
          href={retryUrl}
          action="повторить поиск"
          image="/kit/declined.png"
        />
      ) : (
        <>
          {dbConfigured && !session && !state && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-card bg-urgent px-4 py-3 text-caption">
              <p className="text-ink">
                войдите в аккаунт, чтобы загрузить живые клиники и отправить срочный запрос.
              </p>
              <a
                href="/login"
                className="inline-flex h-9 items-center justify-center rounded-control bg-primary px-4 text-note font-semibold text-on-primary"
              >
                <span className="-translate-y-[1px] leading-none">войти</span>
              </a>
            </div>
          )}

          {/* Двухстрочный соединённый пикер A6 (как Search Picker в Figma) */}
          <section className="grid gap-1.5">
            <ConnectedRow split="left">
              <button
                type="button"
                onClick={() => setSelectedPet(selectedPet === "barsik" ? "busya" : "barsik")}
                className="flex h-12 w-[122px] shrink-0 items-center justify-between gap-1.5 rounded-control bg-surface pr-2.5 pl-1.5 text-caption font-medium text-ink shadow-tab"
              >
                <span className="flex items-center gap-1.5">
                  <img
                    alt=""
                    src={selectedPet === "barsik" ? "/kit/barsik.png" : "/kit/cat.png"}
                    className="size-8 rounded-control object-cover"
                  />
                  <span className="-translate-y-[1.5px] leading-none">
                    {selectedPet === "barsik" ? "Барсик" : "Буся"}
                  </span>
                </span>
                <UiIcon name="chevronDown" className="size-3.5 text-secondary" />
              </button>
              <div className="flex h-12 flex-1 min-w-0 items-center justify-between gap-1.5 rounded-control bg-surface px-3 text-caption text-ink shadow-tab">
                <span className="flex min-w-0 items-center gap-1.5">
                  <UiIcon name="pin" className="size-4 shrink-0 text-ink" />
                  <span className="truncate -translate-y-[1.5px] leading-none">ул. Строителей, 10</span>
                </span>
                <UiIcon name="chevronDown" className="size-3.5 shrink-0 text-secondary" />
              </div>
            </ConnectedRow>

            <ConnectedRow split="right">
              <button
                type="button"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen(!filtersOpen)}
                className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-control px-3 text-caption font-medium shadow-tab ${
                  selectedService
                    ? "bg-primary text-on-primary"
                    : "bg-surface text-ink"
                }`}
              >
                <UiIcon name="sliders" className="size-4" />
                <span className="truncate -translate-y-[1.5px] leading-none">
                  {selectedService ? selectedService : "уточнить поиск"}
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setCallNotice("карта в учебной версии КТ-3 не подключается, клиники показаны списком.")
                }
                className="flex h-12 w-[112px] shrink-0 items-center justify-center gap-1.5 rounded-control bg-surface px-3 text-caption font-medium text-ink shadow-tab"
              >
                <UiIcon name="map" className="size-4" />
                <span className="-translate-y-[1.5px] leading-none">карта</span>
              </button>
            </ConnectedRow>

            {selectedService && (
              <div className="flex justify-end px-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedService("");
                    setFiltersOpen(false);
                  }}
                  className="text-note font-medium text-accent underline"
                >
                  сбросить фильтр
                </button>
              </div>
            )}

            {filtersOpen && (
              <div className="flex flex-wrap gap-2 rounded-card bg-surface p-3 shadow-card">
                {filterOptions.map((item) => {
                  const active = selectedService.toLowerCase() === item.toLowerCase();
                  return (
                    <button
                      type="button"
                      key={item}
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedService(active ? "" : item);
                        setFiltersOpen(false);
                      }}
                      className={`inline-flex h-9 items-center justify-center rounded-control px-3.5 text-caption font-medium ${
                        active ? "bg-primary text-on-primary" : "bg-canvas text-ink"
                      }`}
                    >
                      <span className="-translate-y-[1.5px] leading-none">{item}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {callNotice && (
            <p role="status" className="rounded-card bg-urgent px-4 py-3 text-caption text-ink">
              {callNotice}
            </p>
          )}

          {state === "empty" || !first ? (
            <Message
              title="свободных клиник не нашлось"
              text="попробуйте сбросить фильтр или выбрать другую услугу."
              href="/clinics"
              action="сбросить условия"
              image="/kit/no-results.png"
            />
          ) : (
            <>
              {/* Hero Clinic Card — A6 */}
              <article className="rounded-card bg-surface p-1 shadow-card">
                <div className="grid gap-3 rounded-card bg-urgent p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 items-center gap-1.5 rounded-control bg-surface px-3 text-caption font-medium text-ink shadow-tab">
                      <UiIcon name="clock" className="size-4" />
                      <span className="-translate-y-[1px] leading-none">
                        ≈ {first.minutes} мин до приёма
                      </span>
                    </span>
                    <button
                      type="button"
                      aria-label={`Показать ${first.name} на карте`}
                      onClick={() =>
                        setCallNotice(`адрес клиники «${first.name}» — ${first.details.address}.`)
                      }
                      className="grid size-10 place-items-center rounded-control bg-surface text-ink shadow-tab"
                    >
                      <UiIcon name="pin" className="size-4" />
                    </button>
                  </div>

                  <div className="grid gap-0.5">
                    <p className="text-caption font-medium text-accent">быстрее всего примет</p>
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="text-title font-bold text-ink">{first.name}</h2>
                      <span className="text-body font-medium text-ink">{first.price}</span>
                    </div>
                    <p className="text-caption text-secondary">
                      {first.details.travel}, {first.details.wait}
                    </p>
                  </div>

                  <div className="grid gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setCallNotice(
                          `учебная версия: звонок в клинику «${first.name}» не совершается.`
                        )
                      }
                      className="relative flex min-h-14 items-center justify-center rounded-control bg-primary px-14 text-on-primary shadow-card hover:bg-primary-hover"
                    >
                      <span className="absolute left-1.5 grid size-11 place-items-center rounded-control bg-surface text-ink">
                        <UiIcon name="phone" className="size-5" />
                      </span>
                      <span className="-translate-y-[2px] text-center text-body font-semibold leading-none">
                        позвонить
                      </span>
                    </button>

                    <a
                      href={requestHref(first.id)}
                      className="relative flex min-h-14 items-center justify-center rounded-control border border-line bg-glass px-14 text-ink shadow-card hover:bg-surface"
                    >
                      <span className="absolute left-1.5 grid size-11 place-items-center rounded-control bg-surface text-ink">
                        <UiIcon name="send" className="size-5" />
                      </span>
                      <span className="grid -translate-y-[1.5px] gap-0.5 text-center leading-tight">
                        <span className="text-body font-semibold">записаться онлайн</span>
                        <span className="text-note text-secondary">ответ до 5 мин</span>
                      </span>
                    </a>
                  </div>
                </div>

                {expandedId === first.id && (
                  <div className="px-3 pb-2">
                    <ClinicDetailsPanel clinic={first} onWhite />
                  </div>
                )}

                <button
                  type="button"
                  aria-expanded={expandedId === first.id}
                  aria-label={expandedId === first.id ? "Свернуть подробности" : "Показать подробности"}
                  onClick={() => setExpandedId(expandedId === first.id ? null : first.id)}
                  className="flex w-full items-center justify-center py-2 text-secondary hover:text-ink"
                >
                  <UiIcon
                    name={expandedId === first.id ? "chevronUp" : "chevronDown"}
                    className="size-4"
                  />
                </button>
              </article>

              {/* Другие клиники — A6 */}
              {rest.length > 0 && (
                <section className="grid gap-3">
                  <div className="flex items-baseline justify-between px-1">
                    <h2 className="text-heading font-semibold text-ink">другие клиники</h2>
                    <span className="text-caption text-secondary">ещё {rest.length}</span>
                  </div>

                  {rest.map((clinic) => {
                    const isOpen = expandedId === clinic.id;
                    return (
                      <article
                        key={clinic.id}
                        className="rounded-card bg-glass p-1 shadow-card"
                      >
                        <div className="grid gap-3 rounded-card bg-surface p-4">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-heading font-semibold text-ink">{clinic.name}</h3>
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex h-8 items-center gap-1 rounded-control bg-urgent px-2.5 text-caption font-medium text-ink">
                                <UiIcon name="clock" className="size-3.5" />
                                <span className="-translate-y-[1px] leading-none">
                                  ≈ {clinic.minutes} мин
                                </span>
                              </span>
                              <button
                                type="button"
                                aria-label={`Адрес ${clinic.name}`}
                                onClick={() =>
                                  setCallNotice(
                                    `адрес клиники «${clinic.name}» — ${clinic.details.address}.`
                                  )
                                }
                                className="grid size-9 place-items-center rounded-control border border-line bg-surface text-ink"
                              >
                                <UiIcon name="pin" className="size-4" />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-baseline justify-between gap-2 text-caption">
                            <p className="text-secondary">{clinic.tags.slice(0, 3).join(", ")}</p>
                            <span className="font-medium text-ink">{clinic.price}</span>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setCallNotice(
                                  `учебная версия: звонок в клинику «${clinic.name}» не совершается.`
                                )
                              }
                              className="flex min-h-12 items-center gap-1.5 rounded-control bg-primary p-1.5 pr-3 text-caption font-medium text-on-primary shadow-tab hover:bg-primary-hover"
                            >
                              <span className="grid size-9 shrink-0 place-items-center rounded-control bg-surface text-ink">
                                <UiIcon name="phone" className="size-4" />
                              </span>
                              <span className="flex-1 -translate-y-[1px] text-center leading-none">
                                позвонить
                              </span>
                            </button>

                            <a
                              href={requestHref(clinic.id)}
                              className="flex min-h-12 items-center gap-1.5 rounded-control border border-line bg-surface p-1.5 pr-3 text-caption font-medium text-ink shadow-tab hover:bg-canvas"
                            >
                              <span className="grid size-9 shrink-0 place-items-center rounded-control bg-canvas text-ink">
                                <UiIcon name="send" className="size-4" />
                              </span>
                              <span className="flex-1 -translate-y-[1px] text-center leading-tight">
                                записаться онлайн
                              </span>
                            </a>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="px-3 pb-2">
                            <ClinicDetailsPanel clinic={clinic} />
                          </div>
                        )}

                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-label={isOpen ? "Свернуть подробности" : "Показать подробности"}
                          onClick={() => setExpandedId(isOpen ? null : clinic.id)}
                          className="flex w-full items-center justify-center py-2 text-secondary hover:text-ink"
                        >
                          <UiIcon name={isOpen ? "chevronUp" : "chevronDown"} className="size-4" />
                        </button>
                      </article>
                    );
                  })}
                </section>
              )}

              <footer className="mt-2 grid gap-2">
                <p className="text-center text-note text-secondary">
                  время включает дорогу и ожидание. уточните доступность специалиста по телефону.
                </p>
                <Action secondary href="/">
                  на главную
                </Action>
              </footer>
            </>
          )}
        </>
      )}
    </Page>
  );
}
