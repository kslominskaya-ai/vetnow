"use client";

import { useEffect, useState } from "react";
import { findClinicById } from "@/lib/clinics";
import { loadSessionInfo, translateDbError, type SessionInfo } from "@/lib/requests";
import { getSupabase } from "@/lib/supabase";
import { Action, Loading, Page } from "./kit";
import { Button } from "./ui/button";

export default function AuthView() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    const { session: info, error: loadErr, configured: hasDb } = await loadSessionInfo();
    setSession(info);
    setConfigured(hasDb);
    setError(loadErr);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!email.trim() || !email.includes("@")) {
      setError("введите корректную электронную почту.");
      return;
    }
    if (password.length < 6) {
      setError("пароль должен быть не короче 6 символов.");
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      setError("база Supabase не подключена. проверьте локальный файл .env.local.");
      return;
    }

    setBusy(true);
    if (mode === "login") {
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInErr) {
        setBusy(false);
        setError(translateDbError(signInErr));
        return;
      }
      const { session: info, error: profileErr } = await loadSessionInfo();
      setBusy(false);
      if (profileErr || !info) {
        setError(profileErr || "не удалось загрузить профиль пользователя.");
        return;
      }
      setSession(info);
      if (info.profile.role === "admin") {
        window.location.assign("/clinic");
      } else {
        window.location.assign("/requests");
      }
      return;
    }

    const { error: signUpErr } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (signUpErr) {
      setError(translateDbError(signUpErr));
      return;
    }
    setNotice(
      "аккаунт владельца создан. если включено подтверждение почты, проверьте письмо, или войдите с учебным аккаунтом."
    );
    await refresh();
  }

  async function handleSignOut() {
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
    setSession(null);
    setEmail("");
    setPassword("");
    setNotice("вы вышли из аккаунта.");
  }

  const clinicName = session?.profile.clinic_id
    ? findClinicById(session.profile.clinic_id)?.name || `клиника #${session.profile.clinic_id}`
    : null;

  return (
    <Page title="профиль и вход" back="/">
      {loading ? (
        <Loading text="проверяем текущую сессию…" />
      ) : !configured ? (
        <section className="grid gap-3 rounded-card bg-surface p-5 shadow-card">
          <h2 className="text-heading font-semibold text-ink">база данных не подключена</h2>
          <p className="text-caption text-secondary">
            чтобы войти в аккаунт, укажите NEXT_PUBLIC_SUPABASE_URL и
            NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY в локальном файле .env.local и перезапустите
            сервер.
          </p>
          <Action href="/">вернуться на главную</Action>
        </section>
      ) : session ? (
        <section className="grid gap-4">
          <div className="grid gap-3 rounded-card bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-8 items-center justify-center rounded-control bg-urgent px-3 text-caption font-medium text-accent">
                <span className="-translate-y-[1px] leading-none">
                  {session.profile.role === "admin" ? "администратор клиники" : "владелец питомца"}
                </span>
              </span>
            </div>
            <h2 className="text-title font-bold text-ink wrap-anywhere">{session.email}</h2>
            <p className="text-caption text-secondary">
              {session.profile.role === "admin"
                ? `привязанная клиника — ${clinicName}. вы видите только входящие запросы своей клиники и можете подтверждать или отклонять их.`
                : "вы можете выбирать клинику, отправлять срочные запросы, изменять их до ответа и отменять."}
            </p>
          </div>

          <div className="grid gap-3">
            {session.profile.role === "admin" ? (
              <Action href="/clinic">открыть кабинет клиники</Action>
            ) : (
              <>
                <Action href="/clinics">выбрать клинику (SOS)</Action>
                <Action secondary href="/requests">
                  мои срочные запросы
                </Action>
              </>
            )}

            <Button
              type="button"
              onClick={handleSignOut}
              className="min-h-14 bg-glass text-ink shadow-card hover:bg-surface"
            >
              выйти из аккаунта
            </Button>
          </div>
        </section>
      ) : (
        <section className="grid gap-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-control bg-glass p-1.5 shadow-card">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`inline-flex h-11 items-center justify-center rounded-control text-caption font-semibold ${
                mode === "login" ? "bg-primary text-on-primary shadow-tab" : "text-ink"
              }`}
            >
              <span className="-translate-y-[1.5px] leading-none">вход</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className={`inline-flex h-11 items-center justify-center rounded-control text-caption font-semibold ${
                mode === "signup" ? "bg-primary text-on-primary shadow-tab" : "text-ink"
              }`}
            >
              <span className="-translate-y-[1.5px] leading-none">регистрация</span>
            </button>
          </div>

          <form noValidate onSubmit={handleSubmit} className="grid gap-4 rounded-card bg-surface p-5 shadow-card">
            <div className="grid gap-1">
              <h2 className="text-heading font-semibold text-ink">
                {mode === "login" ? "вход в Vetnow" : "новый аккаунт владельца"}
              </h2>
              <p className="text-caption text-secondary">
                {mode === "login"
                  ? "войдите под ролью владельца питомца или администратора клиники"
                  : "новые аккаунты всегда создаются с ролью владельца"}
              </p>
            </div>

            <label className="grid gap-1.5 text-caption text-secondary">
              электронная почта
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="name@example.com"
                className="w-full rounded-control bg-canvas px-4 py-3.5 text-body text-ink placeholder:text-secondary"
              />
            </label>

            <label className="grid gap-1.5 text-caption text-secondary">
              пароль
              <input
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                placeholder="минимум 6 символов"
                className="w-full rounded-control bg-canvas px-4 py-3.5 text-body text-ink placeholder:text-secondary"
              />
            </label>

            {error && (
              <p role="alert" className="rounded-card bg-urgent p-3 text-caption text-accent">
                {error}
              </p>
            )}

            {notice && (
              <p role="status" className="rounded-card bg-booking p-3 text-caption text-ink">
                {notice}
              </p>
            )}

            <Button disabled={busy} type="submit" className="min-h-14 shadow-card">
              {busy
                ? "выполняем вход…"
                : mode === "login"
                  ? "войти"
                  : "зарегистрироваться"}
            </Button>
          </form>
        </section>
      )}
    </Page>
  );
}
