import { Quiz } from "@/app/(kambaz)/store/quizzesStore";

export const formatDate = (d: Date) =>
  d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

// Closed after the Until date, Not available before the Available date,
// otherwise Available. Missing dates are treated as open-ended.
export function availability(q: Quiz, now = new Date()) {
  const from = q.available ? new Date(q.available) : null;
  const until = q.until ? new Date(q.until) : null;
  if (until && now > until) return "Closed";
  if (from && now < from) return `Not available until ${formatDate(from)}`;
  return "Available";
}

export const dueText = (q: Quiz) =>
  q.due ? `Due ${formatDate(new Date(q.due))}` : "No due date";
