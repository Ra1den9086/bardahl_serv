"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Tab = "stats" | "masters" | "schedule" | "queue" | "oil" | "photos";

const nav: { id: Tab; icon: string; label: string; badge?: number }[] = [
  { id: "stats", icon: "▥", label: "Статистика" },
  { id: "masters", icon: "♟", label: "Мастера" },
  { id: "schedule", icon: "▦", label: "График" },
  { id: "queue", icon: "↬", label: "Очередь" },
  { id: "oil", icon: "◉", label: "Масло", badge: 3 },
  { id: "photos", icon: "▣", label: "Фотоотчёт", badge: 6 },
];

const masters = [
  ["Романов Михаил", "romanov2027@example.com", "КШТ"],
  ["Белоусов Николай", "belousov2027@example.com", "КШТ"],
  ["Тюрин Дмитрий", "tyurin2027@example.com", "КШТ"],
  ["Титов Александр", "titov2027@example.com", "КШТ"],
  ["Агеев Алексей", "ageev2027@example.com", "КШТ"],
  ["Данилов Вадим", "danilov2027@example.com", "КШТ"],
  ["Новолодский Иван", "novolodskiy2027@example.com", "Металлургов"],
  ["Афанасьев Константин", "afanasev2027@example.com", "Металлургов"],
  ["Шатаев Яков", "shataev2027@example.com", "Металлургов"],
];

const rating = [
  ["Агеев Алексей", "20 180 ₸", "25 услуг · 6 Авто", 100],
  ["Титов Александр", "14 780 ₸", "8 услуг · 5 Авто", 73],
  ["Данилов Вадим", "12 460 ₸", "20 услуг · 5 Авто", 62],
  ["Тюрин Дмитрий", "4 680 ₸", "6 услуг · 2 Авто", 23],
  ["Белоусов Николай", "0 ₸", "0 услуг · 0 Авто", 0],
];

const orders = [
  ["Chevrolet Cobalt", "11:49", "Агеев Алексей", "Демонтаж защиты — 500 ₸ · Замена масла в АКПП — 4 500 ₸", "5 000 ₸"],
  ["Ниссан", "11:34", "Данилов Вадим", "Замена масла в двигателе — 1 600 ₸", "1 600 ₸"],
  ["Toyota Land Cruiser Prado", "11:19", "Агеев Алексей", "Замена масла в двигателе · Фильтры · Демонтаж защиты · Шприцовка", "5 580 ₸"],
  ["Subaru Outback", "11:06", "Титов Александр", "Замена масла в двигателе · Воздушный и салонный фильтры", "2 080 ₸"],
];

const scheduleNames = ["Данилов Вадим", "Белоусов Николай", "Титов Александр", "Тюрин Дмитрий", "Агеев Алексей", "Романов Михаил"];
const shifts = ["8", "В", "В", "8", "9", "9", "8", "В", "В", "10", "8", "9", "9", "В", "В", "10", "8", "9к", "8", "В", "В", "10", "8", "9к", "8", "В", "В", "10", "8", "9к", "8"];

function Login({ onLogin }: { onLogin: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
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

      if (response.ok) onLogin();
      else setError("Неверный логин или пароль");
    } catch {
      setError("Не удалось выполнить вход. Попробуйте ещё раз.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login-page">
      <Header compact />
      <main className="login-main">
        <form className="login-card" onSubmit={submit}>
          <h1>Вход в BARDAHL</h1>
          <label htmlFor="username">Логин</label>
          <input id="username" name="username" placeholder="Введите логин" autoComplete="username" required />
          <label htmlFor="password">Пароль</label>
          <input id="password" name="password" type="password" placeholder="Пароль" autoComplete="current-password" required />
          <button className="primary login-submit" disabled={busy}>{busy ? "Проверяем…" : "Войти"}</button>
          {error ? <p className="login-error">{error}</p> : <p className="login-note">Войдите под личной учётной записью.</p>}
        </form>
      </main>
      <Footer />
    </div>
  );
}

function Header({ compact = false, onLogout }: { compact?: boolean; onLogout?: () => void }) {
  return (
    <header className={compact ? "site-header login-header" : "site-header"}>
      <button className="theme-button" aria-label="Выбрать фон">◉</button>
      <div className="brand-block">
        <img src="/wordmark.svg" alt="BARDAHL" />
        <div>QUEUE · WORK TRACKING · OIL · STATISTICS</div>
      </div>
      {onLogout && <button className="logout-button" onClick={onLogout} aria-label="Выйти из аккаунта">⏻</button>}
    </header>
  );
}

function Footer() { return <footer>BARDAHL · SERVICE PLATFORM · © 2026</footer>; }

function Stats() {
  return <>
    <section className="panel stats-panel">
      <h2 className="section-title">Статистика работ мастеров</h2>
      <h3 className="record-label">⚑ Рекорды среди мастеров · за всё время</h3>
      <div className="record-grid">
        <div><span>Лучший день</span><strong>56 980 ₸</strong><small>15.11.2026 г.</small><b>Романов Михаил</b></div>
        <div><span>Лучший месяц</span><strong>627 550 ₸</strong><small>ноябрь 2026 г.</small><b>Данилов Вадим</b></div>
      </div>
      <div className="control-grid"><label>Филиал<select defaultValue="КШТ"><option>Металлургов</option><option>КШТ</option><option>Оба филиала</option></select></label><label>Дата<input type="date" defaultValue="2026-12-12" /></label></div>
      <div className="segment"><button className="active">За день</button><button>За месяц</button><button>За год</button></div>
      <div className="kpis"><div><span>Сумма работ</span><strong>52 100 ₸</strong></div><div><span>Услуг</span><strong>59</strong></div><div><span>Авто</span><strong>18</strong></div></div>
      <p className="muted">Сравнение с прошлым периодом: -46% по сумме работ</p>
      <button className="collapse-line">▥ &nbsp; Топ услуг за день <span>⌄</span></button>
      <h2 className="left-title">Рейтинг мастеров</h2>
      <div className="rating-list">{rating.map((r, i) => <div className="rating-row" key={String(r[0])}><span className="rank">{i + 1}</span><div className="rating-copy"><b>{r[0]}</b><strong>{r[1]}</strong><div className="progress"><i style={{ width: `${r[3]}%` }} /></div><small>{r[2]}</small></div></div>)}</div>
      <div className="report-buttons"><button>PDF-отчёт руководителя</button><button>Скачать рейтинг (Excel / CSV)</button></div>
    </section>
    <section className="panel history-panel">
      <h2 className="left-title">История заказов</h2>
      <div className="history-filters"><input placeholder="Марка, модель или госномер" /><select defaultValue="День"><option>День</option><option>Месяц</option><option>Год</option><option>Всё время</option></select><input type="date" defaultValue="2026-12-12" /></div>
      <p className="muted">Заказы за 2026-12-12 · 18</p>
      <div className="orders">{orders.map(o => <article key={o[0]}><h3>{o[0]}</h3><p>{o[1]} · КШТ · {o[2]}</p><div>{o[3]}</div><strong>Итого: {o[4]}</strong></article>)}</div>
    </section>
  </>;
}

function Masters() {
  const [branch, setBranch] = useState("Все");
  const visible = masters.filter(m => branch === "Все" || m[2] === branch);
  return <section className="panel masters-panel">
    <div className="panel-head"><h2>Мастера <span>15</span></h2><div><button>Обновить</button><button className="primary">＋ Добавить</button></div></div>
    <div className="segment filters">{["Все", "Металлургов", "КШТ"].map(x => <button key={x} className={branch === x ? "active" : ""} onClick={() => setBranch(x)}>{x}</button>)}</div>
    <div className="master-list">{visible.map(m => <article key={m[1]}><div className="avatar">{m[0][0]}</div><div className="master-copy"><h3>{m[0]}</h3><p>{m[1]}</p><div><b>Мастер</b><span>{m[2]}</span><em>● Активен</em></div></div><button aria-label={`Редактировать ${m[0]}`}>✎</button></article>)}</div>
  </section>;
}

function Schedule() {
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  return <section className="panel schedule-panel">
    <div className="segment"><button>Металлургов</button><button className="active">КШТ</button></div>
    <div className="month-head"><button disabled>‹</button><h2>Декабрь 2026</h2><button>›</button></div>
    <div className="schedule-wrap"><table><thead><tr><th>Мастер</th>{days.map(d => <th className={[5,6,12,13,19,20,26,27].includes(d) ? "weekend" : ""} key={d}><small>{["пн","вт","ср","чт","пт","сб","вс"][(d) % 7]}</small>{d}</th>)}</tr></thead><tbody>{scheduleNames.map((name, ri) => <tr key={name}><th>{name}</th>{days.map((d, i) => <td className={[5,6,12,13,19,20,26,27].includes(d) ? "weekend" : ""} key={d}>{shifts[(i + ri * 3) % shifts.length]}</td>)}</tr>)}</tbody></table></div>
    <div className="schedule-actions"><button className="primary">Сохранить изменения</button><button>Мастера</button><button>Вернуть расчёт</button></div>
  </section>;
}

function Queue() {
  const rows = [["№1", "Титов Александр", "№ 1", "Антифриз", "09:55", "red"], ["№2", "Агеев Алексей", "№ 4", "АКПП", "11:49", "blue"], ["№3", "Данилов Вадим", "№ 2", "", "", ""], ["№4", "Тюрин Дмитрий", "№ 3", "", "", ""]];
  return <><section className="panel branch-panel"><strong>КШТ</strong><label>Филиал<select defaultValue="КШТ"><option>Металлургов</option><option>КШТ</option></select></label></section><section className="panel queue-panel"><div className="queue-title"><h2>Очередь по боксам <span>4</span></h2><label><input type="range" defaultValue="88" />100%</label></div><div className="queue-wrap"><table><thead><tr><th>Позиция</th><th>Бокс</th>{[1,2,3,4,5].map(x => <th key={x}>Круг {x}</th>)}</tr></thead><tbody>{rows.map(r => <tr key={r[0]}><td><b>{r[0]}</b><span>{r[1]}</span></td><td><b>{r[2]}</b></td><td>{r[3] ? <div className={`service-chip ${r[5]}`}><span>{r[3] === "АКПП" ? "♨" : "♨"}</span><b>{r[3]}</b><small>{r[4]}</small></div> : "–"}</td><td>–</td><td>–</td><td>–</td><td>–</td></tr>)}</tbody></table></div></section></>;
}

function Oil() {
  const [kind, setKind] = useState("Поставили на розлив");
  return <><section className="panel oil-form"><div className="segment"><button className={kind === "Поставили на розлив" ? "active" : ""} onClick={() => setKind("Поставили на розлив")}>▣ &nbsp; Поставили на розлив</button><button className={kind === "Накладная" ? "active" : ""} onClick={() => setKind("Накладная")}>▤ &nbsp; Накладная</button></div><div className="oil-inputs"><input placeholder="например: Bardahl 5w30" /><input placeholder="Бокс №" /><input placeholder="Комментарий" /></div><button className="primary oil-send">Отправить</button><div className="segment oil-tabs"><button className="active">Активные (3)</button><button>▣ &nbsp; Архив</button></div></section><section className="oil-list">{["Mitasu 5w40 MJ-M12 (200L)", "Areca 10w40 S3200 (210L)", "Areca 5w40 f4500 (210L)"].map((x, i) => <article key={x}><div><p>▥ Списано в розлив · Металлургов · <em>ожидает подтверждения мастером</em></p><h3>{x}</h3><small>Бухгалтер · 11.12 15:{31 - i * 2}</small></div><button aria-label="Подтвердить">✓</button></article>)}</section></>;
}

function Photos() {
  const groups = [["Ударцев А.", 4], ["Овчинников Д.", 4], ["Драгункин С.", 3], ["Шатаев Я.", 3], ["Афанасьев К.", 5]];
  return <section className="photos-page"><div className="segment photo-branches"><button>КШТ <b>6</b></button><button className="active">Металлургов</button></div><h3 className="day-label">ВЧЕРА</h3>{groups.map((g, i) => <article className="photo-group" key={String(g[0])}><div><b>{g[0]}</b><span>11.12 {20 - Math.floor(i / 2)}:{i % 2 ? "08" : "30"}</span></div><section>{Array.from({ length: Number(g[1]) }, (_, j) => <button className={(i + j) % 4 === 2 ? "has-photo" : ""} aria-label={`Фото ${j + 1}`} key={j}>{(i + j) % 4 === 2 ? <img src={i % 2 ? "/svc-antifriz.webp" : "/svc-akpp.webp"} alt="Фотоотчёт" /> : null}</button>)}</section></article>)}</section>;
}

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("stats");
  const content = useMemo(() => ({ stats: <Stats />, masters: <Masters />, schedule: <Schedule />, queue: <Queue />, oil: <Oil />, photos: <Photos /> })[tab], [tab]);
  async function logout() {
    await fetch("/api/logout", { method: "POST" }).catch(() => undefined);
    onLogout();
  }
  return <div className="dashboard"><Header onLogout={logout} /><main><nav className="main-nav" aria-label="Разделы">{nav.map(item => <button key={item.id} className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)}><span>{item.icon}</span>{item.label}{item.badge && <b>{item.badge}</b>}</button>)}</nav>{content}</main><Footer /></div>;
}

export default function Home() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((session) => setLoggedIn(Boolean(session.authenticated)))
      .catch(() => setLoggedIn(false));
  }, []);

  if (loggedIn === null) return <div className="auth-loading">BARDAHL</div>;
  return loggedIn ? <Dashboard onLogout={() => setLoggedIn(false)} /> : <Login onLogin={() => setLoggedIn(true)} />;
}
