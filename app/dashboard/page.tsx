import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import ThemeToggle from "@/app/theme/ThemeToggle";
import styles from "./dashboard.module.css";
import Dashboard from "./Dashboard";
import { getAllRecordingSessions } from "@/lib/data/session";

export const metadata: Metadata = {
  title: "Dashboard | Repro",
  description: "Record bugs and generate automated reproduction tests.",
};

async function SessionOverview() {
  await connection();
  const sessions = await getAllRecordingSessions();
  if ("error" in sessions) {
    return (
      <div className={`${styles.surface} ${styles.emptyState}`} role="alert">
        <h2>Couldn’t load sessions</h2>
        <p>{sessions.error}</p>
        <a className={styles.resetFilters} href="/dashboard">Try again</a>
      </div>
    );
  }
  return <Dashboard sessions={sessions} />;
}

export default function DashboardPage() {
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
        <Suspense fallback={<p className={styles.emptyState} role="status">Loading sessions…</p>}>
          <SessionOverview />
        </Suspense>
      </main>
    </div>
  );
}
