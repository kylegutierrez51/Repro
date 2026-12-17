"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./dashboard.module.css";
import ThemeToggle from "@/app/theme/ThemeToggle";

type Session = {
  id: string;
  title: string;
  created: string;
  status: "Bug reproduced" | "Execution error" | "Draft";
  hasTest: boolean;
};

const sessions: Session[] = [
  { id: "0012", title: "Cart resets", created: "2026-11-11", status: "Bug reproduced", hasTest: true },
  { id: "0011", title: "Form validation", created: "2026-11-10", status: "Bug reproduced", hasTest: true },
  { id: "0010", title: "Missing error msg", created: "2026-11-09", status: "Execution error", hasTest: true },
  { id: "0009", title: "Checkout navigation", created: "2026-11-08", status: "Draft", hasTest: false },
  { id: "0008", title: "Shipping country clears cart", created: "2026-11-07", status: "Bug reproduced", hasTest: true },
  { id: "0007", title: "Quantity update loses items", created: "2026-11-06", status: "Bug reproduced", hasTest: true },
  { id: "0006", title: "Checkout button stays disabled", created: "2026-11-05", status: "Execution error", hasTest: true },
  { id: "0005", title: "Address form drops apartment number", created: "2026-11-04", status: "Bug reproduced", hasTest: true },
  { id: "0004", title: "Cart total ignores quantity", created: "2026-11-03", status: "Bug reproduced", hasTest: true },
  { id: "0003", title: "Back navigation clears address", created: "2026-11-02", status: "Draft", hasTest: false },
  { id: "0002", title: "Empty cart allows checkout", created: "2026-11-01", status: "Bug reproduced", hasTest: true },
  { id: "0001", title: "Required email accepts spaces", created: "2026-10-31", status: "Bug reproduced", hasTest: true },
];

const statusClasses = {
  "Bug reproduced": styles.reproduced,
  "Execution error": styles.error,
  Draft: styles.draft,
};

function formatDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "short", day: "2-digit", timeZone: "UTC",
  });
}

export default function Dashboard() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"All" | Session["status"]>("All");
  const [pageIndex, setPageIndex] = useState(0);
  const searchTerm = query.trim().toLowerCase();
  const matchingSessions = sessions.filter(session => (
    (status === "All" || session.status === status)
    && (session.title.toLowerCase().includes(searchTerm) || `#${session.id}`.includes(searchTerm))
  ));
  const pageCount = Math.max(1, Math.ceil(matchingSessions.length / 4));
  const visibleSessions = matchingSessions.slice(pageIndex * 4, pageIndex * 4 + 4);

  function resetFilters() {
    setQuery("");
    setStatus("All");
    setPageIndex(0);
  }

  return (
    <div className={styles.page}>
      <a className={styles.skipLink} href="#dashboard-main">Skip to sessions</a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link className={styles.brand} href="/dashboard" aria-label="Repro home">
            <span className={styles.brandMark} aria-hidden="true"><i /><i /></span>
            Repro
          </Link>
          <nav aria-label="Main navigation">
            <ThemeToggle />
            <Link className={styles.currentNav} href="/dashboard" aria-current="page">Dashboard</Link>
          </nav>
        </div>
      </header>

      <main className={styles.main} id="dashboard-main">
        <div className={styles.intro}>
          <div>
            <h1>Dashboard</h1>
            <p>Record bugs and generate automated reproduction tests.</p>
          </div>
          <Link className={styles.newRecording} href="/sessions/new">
            <span aria-hidden="true">+</span> New recording
          </Link>
        </div>

        <dl className={styles.metrics} aria-label="Session overview">
          <div><dt>Total sessions</dt><dd aria-label="Total sessions">{sessions.length}</dd></div>
          <div><dt>Tests generated</dt><dd aria-label="Tests generated">{sessions.filter(session => session.hasTest).length}</dd></div>
          <div><dt>Bugs reproduced</dt><dd className={styles.reproducedCount} aria-label="Bugs reproduced">{sessions.filter(session => session.status === "Bug reproduced").length}</dd></div>
        </dl>

        <section aria-labelledby="recent-sessions-heading" className={styles.sessions}>
          <div className={styles.sectionHeading}>
            <h2 id="recent-sessions-heading">Recent sessions</h2>
            <span className={styles.resultCount} role="status">{matchingSessions.length} {matchingSessions.length === 1 ? "session" : "sessions"}</span>
          </div>

          <div className={styles.surface}>
            <div className={styles.toolbar}>
              <div className={styles.search}>
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4 4" /></svg>
                <label htmlFor="session-search" className={styles.visuallyHidden}>Search sessions</label>
                <input id="session-search" type="search" placeholder="Search by bug or session ID…" autoComplete="off" value={query} onChange={event => { setQuery(event.target.value); setPageIndex(0); }} />
              </div>
              <div className={styles.statusFilter}>
                <label htmlFor="session-status">Status</label>
                <select id="session-status" value={status} onChange={event => { setStatus(event.target.value as typeof status); setPageIndex(0); }}>
                  <option value="All">All statuses</option>
                  <option value="Bug reproduced">Bug reproduced</option>
                  <option value="Execution error">Execution error</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>

            <div className={styles.tableScroll} role="region" aria-label="Recent sessions table" tabIndex={0}>
              <table className={styles.table} aria-label="Recent sessions">
                <thead><tr><th scope="col">ID</th><th scope="col">Bug</th><th scope="col">Created</th><th scope="col">Status</th><th scope="col"><span className={styles.visuallyHidden}>Action</span></th></tr></thead>
                <tbody>
                  {visibleSessions.length === 0 && (
                    <tr><td colSpan={5} className={styles.emptyState}>
                      <strong>No sessions found</strong>
                      <p>Try another bug title or session ID, or clear your filters.</p>
                      <button type="button" className={styles.resetFilters} onClick={resetFilters}>Reset filters</button>
                    </td></tr>
                  )}
                  {visibleSessions.map(session => (
                    <tr key={session.id}>
                      <td className={styles.sessionId}>#{session.id}</td>
                      <th scope="row" className={styles.bugTitle}>{session.title}</th>
                      <td className={styles.date}><time dateTime={session.created} title={session.created}>{formatDate(session.created)}</time></td>
                      <td><span className={`${styles.badge} ${statusClasses[session.status]}`}><span className={styles.statusDot} aria-hidden="true" />{session.status}</span></td>
                      <td className={styles.action}><Link href={`/sessions/${session.id}${session.status === "Draft" ? "" : "/results"}`} aria-label={`View ${session.title}`}>View<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" /></svg></Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className={styles.tableFooter}>
            <p>{matchingSessions.length ? `Showing ${pageIndex * 4 + 1}–${Math.min(pageIndex * 4 + 4, matchingSessions.length)} of ${matchingSessions.length} sessions` : "Showing 0 sessions"}</p>
            <nav className={styles.pagination} aria-label="Session pagination">
              <button type="button" disabled={pageIndex === 0} onClick={() => setPageIndex(index => index - 1)}>Previous</button>
              <span aria-live="polite" aria-atomic="true">Page {pageIndex + 1} of {pageCount}</span>
              <button type="button" disabled={pageIndex >= pageCount - 1} onClick={() => setPageIndex(index => index + 1)}>Next</button>
            </nav>
          </div>
        </section>
        <p className={styles.demoNote}>Sample sessions. Start a new recording to capture a bug.</p>
      </main>
    </div>
  );
}
