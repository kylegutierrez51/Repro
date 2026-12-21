import Link from "next/link";
import styles from "./review.module.css";

export default function SessionNotFound() {
  return (
    <main className={styles.main}>
      <div className={styles.intro}><h1>Recording not found</h1></div>
      <p>This session doesn’t exist or is no longer available.</p>
      <Link className={styles.backLink} href="/dashboard">Return to dashboard</Link>
    </main>
  );
}
