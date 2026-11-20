import type { Metadata } from "next";
import styles from "./globals.module.css";

export const metadata: Metadata = {
  title: "Repro",
  description: "Turn reproducible bugs into reliable regression tests.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={styles.root}>
      <body className={styles.body}>{children}</body>
    </html>
  );
}
