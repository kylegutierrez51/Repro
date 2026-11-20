import type { Metadata } from "next";
import RecordingWorkspace from "./recording-workspace";

export const metadata: Metadata = {
  title: "New recording | Repro",
  description: "Record the steps to reproduce a bug in the demo application.",
};

export default function NewRecordingPage() {
  return <RecordingWorkspace />;
}
