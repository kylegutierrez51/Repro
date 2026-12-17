import type { Metadata } from "next";
import styles from "./globals.module.css";
import { ThemeProvider } from "./theme/theme-provider";

const themeBootstrap = `(function(){try{var t=localStorage.getItem("repro-theme");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}})()`;

export const metadata: Metadata = {
  title: "Repro",
  description: "Turn reproducible bugs into reliable regression tests.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={styles.root} data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head>
      <body className={styles.body}><ThemeProvider>{children}</ThemeProvider></body>
    </html>
  );
}
