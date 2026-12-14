"use client";

import { useEffect, useState } from "react";
import { findClinicById, formatPhone } from "@/lib/clinics";
import {
  answerUrgentRequestByClinic,
  fetchUrgentRequests,
  formatRequestTime,
  loadSessionInfo,
  speciesLabels,
  statusLabels,
  type SessionInfo,
  type UrgentRequest,
} from "@/lib/requests";
import { getSupabase } from "@/lib/supabase";
import { Loading, Message, Page } from "./kit";
import { Button } from "./ui/button";

export default function ClinicCabinet() {
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [items, setItems] = useState<UrgentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setLoadError(null);
    const { session: info, error: authErr } = await loadSessionInfo();
    if (authErr) {
      setLoadError(authErr);
      setLoading(false);
      return;
    }
    setSession(info);
    if (!info || info.profile.role !== "admin") {
      setItems([]);
      setLoading(false);
      return;
    }
    const { data, error } = await fetchUrgentRequests();
    if (error) {
      setLoadError(error);
    } else {
      setItems(data);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function answer(id: string, decision: "confirmed" | "declined") {
    setBusyId(id);
    setActionError(null);
    const { data, error } = await answerUrgentRequestByClinic(id, decision);
    setBusyId(null);
    if (error || !data) {
      setActionError(error || "не удалось обновить статус запроса.");
      return;
    }
    setItems((prev) => prev.map((r) => (r.id === id ? data : r)));
  }

  async function handleSignOut() {
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
    window.location.assign("/login");
  }

  const clinicName = session?.profile.clinic_id
    ? findClinicById(session.profile.clinic_id)?.name || `клиника #${session.profile.clinic_id}`
    : "клиника";

  return (
    <Page
      title="кабинет клиники"
      back="/"
      right={
        session ? (
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex h-10 items-center justify-center rounded-control bg-surface px-3.5 text-note font-medium text-ink shadow-card"
          >
            <span className="-translate-y-[1px] leading-none">выйти</span>
          </button>
        ) : undefined
      }
    >
      {loading ? (
        <Loading text="загружаем входящие запросы клиники…" />
      ) : loadError ? (
        <Message
          title="не удалось загрузить кабинет"
          text={loadError}
          href="/clinic"
          action="попробовать снова"
          image="/kit/declined.png"
        />
      ) : !session ? (
        <Message
          title="нужен вход администратора"
          text="войдите под аккаунтом администратора клиники, чтобы видеть и подтверждать входящие запросы."
          href="/login"
          action="войти"
          image="/kit/welcome.png"
        />
      ) : session.profile.role !== "admin" ? (
        <Message
          title="доступ только для администратора клиники"
          text="вы вошли как владелец питомца. база данных ограничивает просмотр чужих заявок на уровне RLS."
          href="/requests"
          action="перейти в мои записи"
          image="/kit/declined.png"
        />
      ) : (
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-card bg-surface p-4 shadow-card">
            <div>
              <p className="text-caption text-secondary">администратор клиники</p>
              <h2 className="text-heading font-bold text-ink">{clinicName}</h2>
              <p className="text-note text-secondary">{session.email}</p>
            </div>
            <button
              type="button"
              onClick={loadAll}
              className="inline-flex h-9 items-center justify-center rounded-control bg-canvas px-4 text-caption font-medium text-ink"
            >
              <span className="-translate-y-[1px] leading-none">обновить список</span>
            </button>
          </div>

          {actionError && (
            <p role="alert" className="rounded-card bg-urgent p-4 text-caption text-accent">
              {actionError}
            </p>
          )}

          {items.length === 0 ? (
            <Message
              title="входящих запросов пока нет"
              text={`как только владелец отправит срочный запрос в «${clinicName}», заявка появится здесь.`}
              href="/clinic"
              action="обновить"
              image="/kit/empty.png"
            />
          ) : (
            items.map((item) => (
              <article key={item.id} className="grid gap-3 rounded-card bg-surface p-4 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lead font-semibold text-ink">
                      {item.pet_name} ({speciesLabels[item.species]})
                    </h3>
                    <p className="text-note text-secondary">
                      отправлено {formatRequestTime(item.created_at)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex h-7 items-center justify-center rounded-control px-3 text-note font-semibold ${
                      item.status === "confirmed"
                        ? "bg-booking text-ink"
                        : item.status === "declined"
                          ? "bg-canvas text-secondary"
                          : "bg-urgent text-accent"
                    }`}
                  >
                    <span className="-translate-y-[1px] leading-none">{statusLabels[item.status]}</span>
                  </span>
                </div>

                <dl className="grid gap-2 rounded-card bg-canvas p-3 text-caption">
                  <div>
                    <dt className="text-note text-secondary">телефон владельца</dt>
                    <dd className="text-body font-medium text-ink">{formatPhone(item.phone)}</dd>
                  </div>
                  <div>
                    <dt className="text-note text-secondary">описание ситуации</dt>
                    <dd className="text-body text-ink wrap-anywhere">
                      {item.symptoms || "владелец отправил запрос без описания"}
                    </dd>
                  </div>
                </dl>

                {item.status === "pending" && (
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => answer(item.id, "confirmed")}
                      className="min-h-12"
                    >
                      {busyId === item.id ? "сохраняем…" : "подтвердить приём"}
                    </Button>
                    <Button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => answer(item.id, "declined")}
                      className="min-h-12 bg-urgent text-accent hover:bg-canvas"
                    >
                      отклонить
                    </Button>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      )}
    </Page>
  );
}
