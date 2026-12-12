import type { Metadata } from "next";
import { ReportsView } from "./ReportsView";

export const metadata: Metadata = { title: "Reports" };
// Behind the staff gate, which only renders on the client (see the layout).
export const instant = false;

// Reports of chat messages, reviews and people, and chat blocks (App Store guideline 1.2).
export default function AdminReportsPage() {
  return <ReportsView />;
}
