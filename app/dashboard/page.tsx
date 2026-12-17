import type { Metadata } from "next";
import Dashboard from "./Dashboard";

export const metadata: Metadata = {
  title: "Dashboard | Repro",
  description: "Record bugs and generate automated reproduction tests.",
};

export default function DashboardPage() {
  return <Dashboard />;
}
