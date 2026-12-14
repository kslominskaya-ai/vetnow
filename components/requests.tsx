"use client";

import { useEffect, useState } from "react";
import { findClinicById, formatPhone } from "@/lib/clinics";
import {
  deleteUrgentRequest,
  fetchUrgentRequests,
  formatRequestTime,
  loadSessionInfo,
  speciesLabels,
  updateUrgentRequestByOwner,
  validateRequestInput,
  type SessionInfo,
  type Species,
  type UrgentRequest,
  type ValidationErrors,
} from "@/lib/requests";
import { getSupabase } from "@/lib/supabase";
import { Action, Loading, Message, Page, UiIcon } from "./kit";
import { Button } from "./ui/button";

function StatusHero({ item, clinicName }: { item: UrgentRequest; clinicName: string }) {
  if (item.status === "confirmed") {
    return (
      <div className="grid justify-items-center gap-2 rounded-card bg-booking p-5 text-center">
        <img alt="" src="/kit/confirmed.png" className="size-28 object-contain" />
        <h2 className="text-title font-bold text-ink">{clinicName} ждёт вас</h2>
        <p className="text-caption text-secondary">
          клиника подтвердила срочный приём для питомца {item.pet_name}
        </p>
      </div>
    );
  }
  if (item.status === "declined") {
    return (
      <div className="grid justify-items-center gap-2 rounded-card bg-urgent p-5 text-center">
        <img alt="" src="/kit/declined.png" className="size-28 object-contain" />
        <h2 className="text-title font-bold text-ink">клиника не сможет принять</h2>
        <p className="text-caption text-secondary">
          {clinicName} отклонила запрос для {item.pet_name}. выберите другую ближайшую клинику.
        </p>
      </div>
    );
  }
  return (
    <div className="grid justify-items-center gap-2 rounded-card bg-urgent p-5 text-center">
      <img alt="" src="/kit/waiting.png" className="size-28 object-contain" />
      <h2 className="text-title font-bold text-ink">ждём ответа клиники</h2>
      <p className="text-caption text-secondary">
        запрос передан в клинику {clinicName}. обычно ответ приходит за 1–3 минуты.
      </p>
    </div>
  );
}

export default function RequestsView() {
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [items, setItems] = useState<UrgentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPetName, setEditPetName] = useState("");
  const [editSpecies, setEditSpecies] = useState<Species>("cat");
  const [editPhone, setEditPhone] = useState("");
  const [editSymptoms, setEditSymptoms] = useState("");
  const [editErrors, setEditErrors] = useState<ValidationErrors>({});
  const [saving, setSaving] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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
    if (!info) {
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

  function startEdit(item: UrgentRequest) {
    setEditingId(item.id);
    setEditPetName(item.pet_name);
    setEditSpecies(item.species);
    setEditPhone(formatPhone(item.phone));
    setEditSymptoms(item.symptoms);
    setEditErrors({});
    setActionError(null);
  }

  async function saveEdit(item: UrgentRequest, e: React.FormEvent) {
    e.preventDefault();
    setActionError(null);
    const { errors, normalizedPhone } = validateRequestInput({
      clinic_id: item.clinic_id,
      pet_name: editPetName,
      species: editSpecies,
      phone: editPhone,
      symptoms: editSymptoms,
    });
    setEditErrors(errors);
    if (Object.keys(errors).length > 0 || !normalizedPhone) return;

    setSaving(true);
    const { data, error } = await updateUrgentRequestByOwner(item.id, {
      pet_name: editPetName,
      species: editSpecies,
      phone: normalizedPhone,
      symptoms: editSymptoms,
    });
    setSaving(false);

    if (error || !data) {
      setActionError(error || "не удалось сохранить изменения.");
      return;
    }
    setItems((prev) => prev.map((r) => (r.id === item.id ? data : r)));
    setEditingId(null);
  }

  async function confirmDelete(id: string) {
    setDeletingId(id);
    setActionError(null);
    const { error } = await deleteUrgentRequest(id);
    setDeletingId(null);
    if (error) {
      setActionError(error);
      return;
    }
    setItems((prev) => prev.filter((r) => r.id !== id));
    setConfirmDeleteId(null);
    if (editingId === id) setEditingId(null);
  }

  async function handleSignOut() {
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
    window.location.assign("/login");
  }

  return (
    <Page
      title="мои записи"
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
        <Loading text="загружаем ваши срочные запросы…" />
      ) : loadError ? (
        <Message
          title="не удалось загрузить записи"
          text={loadError}
          href="/requests"
          action="попробовать снова"
          image="/kit/declined.png"
        />
      ) : !session ? (
        <Message
          title="войдите в аккаунт"
          text="здесь появятся ваши срочные запросы в клиники и их актуальный статус."
          href="/login"
          action="войти"
          image="/kit/welcome.png"
        />
      ) : session.profile.role === "admin" ? (
        <Message
          title="вы вошли как администратор клиники"
          text="входящие срочные запросы вашей клиники находятся в кабинете администратора."
          href="/clinic"
          action="перейти в кабинет клиники"
          image="/kit/welcome.png"
        />
      ) : (
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-card bg-surface px-4 py-3 text-caption shadow-card">
            <div>
              <p className="font-semibold text-ink">{session.email}</p>
              <p className="text-note text-secondary">роль — владелец питомца</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={loadAll}
                className="inline-flex h-8 items-center justify-center rounded-control bg-canvas px-3 text-note font-medium text-ink"
              >
                <span className="-translate-y-[1px] leading-none">обновить</span>
              </button>
              <a
                href="/clinics"
                className="inline-flex h-8 items-center justify-center rounded-control bg-primary px-3 text-note font-semibold text-on-primary"
              >
                <span className="-translate-y-[1px] leading-none">новый запрос</span>
              </a>
            </div>
          </div>

          {actionError && (
            <p role="alert" className="rounded-card bg-urgent p-4 text-caption text-accent">
              {actionError}
            </p>
          )}

          {items.length === 0 ? (
            <Message
              title="срочных запросов пока нет"
              text="выберите ближайшую клинику и отправьте срочный запрос, чтобы видеть здесь ответ врача."
              href="/clinics"
              action="выбрать клинику"
              image="/kit/empty.png"
            />
          ) : (
            items.map((item) => {
              const clinic = findClinicById(item.clinic_id);
              const clinicName = clinic?.name || `клиника #${item.clinic_id}`;
              const isEditing = editingId === item.id;
              const isConfirmingDelete = confirmDeleteId === item.id;

              return (
                <article key={item.id} className="grid gap-3 rounded-card bg-surface p-4 shadow-card">
                  <StatusHero item={item} clinicName={clinicName} />

                  {item.status === "pending" && (
                    <div className="grid gap-2 rounded-card bg-canvas p-3 text-caption">
                      <div className="flex items-center gap-2 text-ink">
                        <span className="grid size-6 place-items-center rounded-control bg-urgent text-accent">
                          <UiIcon name="check" className="size-3.5" />
                        </span>
                        запрос отправлен
                      </div>
                      <div className="flex items-center gap-2 rounded-card bg-urgent px-2 py-2 font-medium text-ink">
                        <span className="grid size-6 place-items-center rounded-control bg-surface text-accent">
                          <UiIcon name="clock" className="size-3.5" />
                        </span>
                        {clinicName} рассматривает запрос
                      </div>
                    </div>
                  )}

                  {isEditing ? (
                    <form
                      noValidate
                      onSubmit={(e) => saveEdit(item, e)}
                      className="grid gap-3 rounded-card bg-canvas p-4"
                    >
                      <h3 className="text-lead font-semibold text-ink">изменить данные запроса</h3>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="grid gap-1 text-caption text-secondary">
                          кличка питомца
                          <input
                            type="text"
                            maxLength={40}
                            value={editPetName}
                            onChange={(e) => {
                              setEditPetName(e.target.value);
                              setEditErrors((p) => ({ ...p, pet_name: undefined }));
                            }}
                            className="w-full rounded-control bg-surface px-4 py-2.5 text-body text-ink"
                          />
                          {editErrors.pet_name && (
                            <span role="alert" className="text-note text-accent">
                              {editErrors.pet_name}
                            </span>
                          )}
                        </label>

                        <label className="grid gap-1 text-caption text-secondary">
                          вид питомца
                          <select
                            value={editSpecies}
                            onChange={(e) => setEditSpecies(e.target.value as Species)}
                            className="w-full rounded-control bg-surface px-4 py-2.5 text-body text-ink"
                          >
                            {(Object.keys(speciesLabels) as Species[]).map((k) => (
                              <option key={k} value={k}>
                                {speciesLabels[k]}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      <label className="grid gap-1 text-caption text-secondary">
                        телефон для клиники
                        <input
                          type="tel"
                          value={editPhone}
                          onChange={(e) => {
                            setEditPhone(e.target.value);
                            setEditErrors((p) => ({ ...p, phone: undefined }));
                          }}
                          className="w-full rounded-control bg-surface px-4 py-2.5 text-body text-ink"
                        />
                        {editErrors.phone && (
                          <span role="alert" className="text-note text-accent">
                            {editErrors.phone}
                          </span>
                        )}
                      </label>

                      <label className="grid gap-1 text-caption text-secondary">
                        описание (необязательно)
                        <textarea
                          rows={3}
                          maxLength={500}
                          value={editSymptoms}
                          onChange={(e) => {
                            setEditSymptoms(e.target.value);
                            setEditErrors((p) => ({ ...p, symptoms: undefined }));
                          }}
                          className="w-full rounded-card bg-surface p-3 text-body text-ink"
                        />
                        {editErrors.symptoms && (
                          <span role="alert" className="text-note text-accent">
                            {editErrors.symptoms}
                          </span>
                        )}
                      </label>

                      <div className="grid grid-cols-2 gap-2">
                        <Button disabled={saving} type="submit" className="min-h-12">
                          {saving ? "сохраняем…" : "сохранить"}
                        </Button>
                        <Button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="min-h-12 bg-surface text-ink hover:bg-glass"
                        >
                          отмена
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <dl className="grid gap-2.5 rounded-card bg-canvas p-4 text-caption">
                      <div>
                        <dt className="text-note text-secondary">питомец</dt>
                        <dd className="text-body text-ink">
                          {item.pet_name} ({speciesLabels[item.species]})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-note text-secondary">телефон для связи</dt>
                        <dd className="text-body text-ink">{formatPhone(item.phone)}</dd>
                      </div>
                      {clinic && (
                        <div>
                          <dt className="text-note text-secondary">адрес и дежурный врач</dt>
                          <dd className="text-body text-ink">
                            {clinic.details.address}, {clinic.details.doctor}
                          </dd>
                        </div>
                      )}
                      <div>
                        <dt className="text-note text-secondary">описание для клиники</dt>
                        <dd className="text-body text-ink wrap-anywhere">
                          {item.symptoms || "без описания"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-note text-secondary">отправлено</dt>
                        <dd className="text-body text-ink">{formatRequestTime(item.created_at)}</dd>
                      </div>
                    </dl>
                  )}

                  {isConfirmingDelete ? (
                    <div className="grid gap-2 rounded-card bg-urgent p-4">
                      <p className="text-caption font-semibold text-ink">
                        отменить и удалить этот срочный запрос?
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => confirmDelete(item.id)}
                          className="min-h-12"
                        >
                          {deletingId === item.id ? "удаляем…" : "да, удалить"}
                        </Button>
                        <Button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-12 bg-surface text-ink hover:bg-glass"
                        >
                          оставить
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {item.status === "pending" && !isEditing && (
                        <Button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="min-h-12 flex-1 bg-canvas text-ink hover:bg-line"
                        >
                          изменить данные
                        </Button>
                      )}
                      {item.status === "declined" && (
                        <Action href="/clinics">выбрать другую клинику</Action>
                      )}
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="min-h-12 flex-1 rounded-control px-4 text-caption font-medium text-accent hover:bg-urgent"
                      >
                        {item.status === "pending" ? "отменить запрос" : "удалить запись"}
                      </button>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}
    </Page>
  );
}
