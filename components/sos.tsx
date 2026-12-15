"use client";

import { useEffect, useState } from "react";
import { clinics as presetClinics, findClinicById } from "@/lib/clinics";
import {
  createUrgentRequest,
  fetchDbClinics,
  loadSessionInfo,
  speciesLabels,
  validateRequestInput,
  type DbClinic,
  type SessionInfo,
  type Species,
  type ValidationErrors,
} from "@/lib/requests";
import { Action, Page, UiIcon } from "./kit";
import { Button } from "./ui/button";

export default function Sos({
  pet,
  state,
  clinic,
}: {
  pet?: string;
  state?: string;
  clinic?: string;
}) {
  const parsedClinic = Number(clinic);
  const initialClinicId = presetClinics.some((c) => c.id === parsedClinic)
    ? parsedClinic
    : presetClinics[0].id;
  const initialPetName =
    pet === "barsik" ? "Барсик" : pet === "guest" ? "" : "Буся";

  const [session, setSession] = useState<SessionInfo | null>(null);
  const [configured, setConfigured] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [clinicList, setClinicList] = useState<DbClinic[]>(
    presetClinics.map((c) => ({ id: c.id, name: c.name }))
  );

  const [clinicId, setClinicId] = useState<number>(initialClinicId);
  const [petName, setPetName] = useState<string>(initialPetName);
  const [species, setSpecies] = useState<Species>("cat");
  const [phone, setPhone] = useState<string>("");
  const [symptoms, setSymptoms] = useState<string>(
    state === "error" || state === "filled" ? "Упал со шкафа, хромает на лапу." : ""
  );

  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [serverError, setServerError] = useState<string | null>(
    state === "error" ? "не удалось отправить запрос. проверьте соединение и попробуйте снова." : null
  );
  const [callNotice, setCallNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const { session: info, configured: hasDb } = await loadSessionInfo();
      if (!active) return;
      setSession(info);
      setConfigured(hasDb);
      if (hasDb && info) {
        const { data } = await fetchDbClinics();
        if (active && data.length > 0) {
          setClinicList(data);
          setClinicId((prev) => (data.some((c) => c.id === prev) ? prev : data[0].id));
        }
      }
      setCheckingAuth(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const currentClinicName =
    clinicList.find((c) => c.id === clinicId)?.name ||
    findClinicById(clinicId)?.name ||
    "Зоовет";

  const back = pet === "guest" ? "/?state=empty" : `/clinics?pet=${pet === "barsik" ? "barsik" : "busya"}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const { errors, normalizedPhone } = validateRequestInput({
      clinic_id: clinicId,
      pet_name: petName,
      species,
      phone,
      symptoms,
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0 || !normalizedPhone) return;

    if (!configured || !session) {
      setServerError("войдите в аккаунт владельца, чтобы отправить срочный запрос в клинику.");
      return;
    }

    setSubmitting(true);
    const { data, error } = await createUrgentRequest({
      clinic_id: clinicId,
      pet_name: petName,
      species,
      phone: normalizedPhone,
      symptoms,
    });
    setSubmitting(false);

    if (error || !data) {
      setServerError(error || "не удалось отправить запрос. попробуйте снова.");
      return;
    }

    window.location.assign("/requests");
  }

  return (
    <Page title="срочный запрос" back={back}>
      <h2 className="text-title font-bold text-ink">запрос в {currentClinicName}</h2>

      {!checkingAuth && configured && !session && !state && (
        <section className="grid gap-3 rounded-card bg-urgent p-4 shadow-card">
          <p className="text-body text-ink">
            чтобы отправить срочный запрос и отслеживать ответ клиники, войдите в аккаунт владельца.
          </p>
          <Action href="/login">войти в аккаунт</Action>
        </section>
      )}

      {!checkingAuth && session?.profile.role === "admin" && (
        <section className="grid gap-3 rounded-card bg-urgent p-4 shadow-card">
          <p className="text-body text-ink">
            вы вошли как администратор клиники. срочные запросы отправляют владельцы питомцев, а
            входящие заявки доступны в кабинете клиники.
          </p>
          <Action href="/clinic">открыть кабинет клиники</Action>
        </section>
      )}

      <form noValidate className="flex flex-1 flex-col gap-4" onSubmit={handleSubmit}>
        <div className="grid gap-3 rounded-card bg-glass p-4 shadow-card">
          <label className="grid gap-1.5 text-caption text-secondary">
            клиника
            <select
              value={clinicId}
              onChange={(e) => {
                setClinicId(Number(e.target.value));
                setServerError(null);
              }}
              className="w-full rounded-control bg-surface px-4 py-3 text-body text-ink shadow-tab"
            >
              {clinicList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {fieldErrors.clinic_id && (
              <span role="alert" className="text-note font-medium text-accent">
                {fieldErrors.clinic_id}
              </span>
            )}
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-caption text-secondary">
              кличка питомца
              <input
                type="text"
                value={petName}
                maxLength={40}
                placeholder="например, Барсик"
                onChange={(e) => {
                  setPetName(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, pet_name: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.pet_name)}
                className="w-full rounded-control bg-surface px-4 py-3 text-body text-ink placeholder:text-secondary shadow-tab"
              />
              {fieldErrors.pet_name && (
                <span role="alert" className="text-note font-medium text-accent">
                  {fieldErrors.pet_name}
                </span>
              )}
            </label>

            <label className="grid gap-1.5 text-caption text-secondary">
              вид питомца
              <select
                value={species}
                onChange={(e) => setSpecies(e.target.value as Species)}
                className="w-full rounded-control bg-surface px-4 py-3 text-body text-ink shadow-tab"
              >
                {(Object.keys(speciesLabels) as Species[]).map((key) => (
                  <option key={key} value={key}>
                    {speciesLabels[key]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <label className="grid gap-1.5 text-caption text-secondary">
          телефон для клиники
          <input
            type="tel"
            inputMode="tel"
            value={phone}
            placeholder="+7 900 000 00 00"
            onChange={(e) => {
              setPhone(e.target.value);
              setFieldErrors((prev) => ({ ...prev, phone: undefined }));
              setServerError(null);
            }}
            aria-invalid={Boolean(fieldErrors.phone)}
            className="w-full rounded-control bg-surface px-4 py-3.5 text-body text-ink placeholder:text-secondary shadow-card"
          />
          {fieldErrors.phone && (
            <span role="alert" className="text-note font-medium text-accent">
              {fieldErrors.phone}
            </span>
          )}
        </label>

        <section className="grid gap-1.5">
          <label htmlFor="symptoms" className="text-caption font-medium text-ink">
            что случилось (необязательно)
          </label>
          <p className="text-note text-secondary">
            описание сразу уйдёт врачу, чтобы на месте он быстрее помог питомцу и не тратил время на
            расспросы
          </p>
          <textarea
            id="symptoms"
            value={symptoms}
            onChange={(e) => {
              setSymptoms(e.target.value);
              setFieldErrors((prev) => ({ ...prev, symptoms: undefined }));
              setServerError(null);
            }}
            rows={4}
            maxLength={500}
            placeholder="опишите состояние питомца"
            className="w-full resize-y rounded-card bg-surface p-4 text-body text-ink placeholder:text-secondary shadow-card"
          />
          <div className="flex items-center justify-between text-note text-secondary">
            <span>ожидаем ответ до 5 минут. если ждать нельзя, позвоните в клинику.</span>
            <span>{symptoms.length}/500</span>
          </div>
          {fieldErrors.symptoms && (
            <span role="alert" className="text-note font-medium text-accent">
              {fieldErrors.symptoms}
            </span>
          )}
        </section>

        <div className="mt-auto grid gap-3 pt-2">
          {serverError && (
            <div role="alert" className="grid gap-2 rounded-card bg-urgent p-4 text-accent">
              <p className="text-lead font-semibold">не удалось отправить запрос</p>
              <p className="text-caption text-ink">{serverError}</p>
              {serverError.includes("активный запрос") && (
                <a href="/requests" className="text-caption font-semibold underline">
                  перейти в раздел «записи»
                </a>
              )}
            </div>
          )}

          {callNotice && (
            <p role="status" className="rounded-card bg-surface p-3 text-caption text-ink shadow-card">
              учебная версия: звонок в клинику «{currentClinicName}» не совершается.
            </p>
          )}

          <Button disabled={submitting} type="submit" className="min-h-14 shadow-card">
            {submitting
              ? "отправляем запрос…"
              : symptoms.trim()
                ? "отправить срочный запрос"
                : "отправить без описания"}
          </Button>

          <button
            type="button"
            onClick={() => setCallNotice(!callNotice)}
            className="relative flex min-h-14 items-center justify-center rounded-control border border-line bg-glass px-14 text-ink shadow-card hover:bg-surface"
          >
            <span className="absolute left-1.5 grid size-11 place-items-center rounded-control bg-surface text-ink">
              <UiIcon name="phone" className="size-5" />
            </span>
            <span className="-translate-y-[2px] text-center text-body font-semibold leading-none">
              позвонить вместо запроса
            </span>
          </button>
        </div>
      </form>
    </Page>
  );
}
