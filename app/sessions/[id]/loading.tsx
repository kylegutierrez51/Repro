import styles from "./review.module.css";

export default function LoadingSessionReview() {
  return <main className={styles.main}><p role="status">Loading recording…</p></main>;
}
