"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";

function Header() {
  return (
    <header className="site-header login-header">
      <button className="theme-button" aria-label="Оформление" type="button">◉</button>
      <div className="brand-block">
        <Image src="/wordmark.svg" alt="BARDAHL" width={760} height={120} priority />
        <div>QUEUE · WORK TRACKING · OIL · STATISTICS</div>
      </div>
      <span />
    </header>
  );
}

function Footer() {
  return <footer>BARDAHL · SERVICE PLATFORM · © 2026</footer>;
}

export default function Home() {
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((session) => {
        if (session.authenticated) window.location.replace("/original");
        else setChecking(false);
      })
      .catch(() => setChecking(false));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: data.get("username"),
          password: data.get("password"),
        }),
      });

      if (!response.ok) {
        setError("Неверный логин или пароль");
        return;
      }

      window.location.assign("/original");
    } catch {
      setError("Не удалось выполнить вход. Попробуйте ещё раз.");
    } finally {
      setBusy(false);
    }
  }

  if (checking) return <div className="auth-loading">BARDAHL</div>;

  return (
    <div className="login-page">
      <Header />
      <main className="login-main">
        <form className="login-card" onSubmit={submit}>
          <h1>Вход в BARDAHL</h1>
          <label htmlFor="username">Логин</label>
          <input id="username" name="username" placeholder="Введите логин" autoComplete="username" required autoFocus />
          <label htmlFor="password">Пароль</label>
          <input id="password" name="password" type="password" placeholder="Пароль" autoComplete="current-password" required />
          <button className="primary login-submit" disabled={busy}>
            {busy ? "Подключаем…" : "Войти"}
          </button>
          {error ? (
            <p className="login-error" role="alert">{error}</p>
          ) : (
            <p className="login-note">После входа загрузятся актуальные данные сервисной платформы.</p>
          )}
        </form>
      </main>
      <Footer />
    </div>
  );
}
