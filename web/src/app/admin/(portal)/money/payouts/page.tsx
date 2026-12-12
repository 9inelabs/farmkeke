import type { Metadata } from "next";
import { PayoutsView } from "./PayoutsView";

export const metadata: Metadata = { title: "Payouts to farms" };
// Behind the staff gate, which only renders on the client (see the layout).
export const instant = false;

// Held payments: what Farmkeke owes farms, and paying them.
export default function AdminPayoutsPage() {
  return <PayoutsView />;
}
