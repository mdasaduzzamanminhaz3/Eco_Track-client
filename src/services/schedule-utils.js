// Pickup scheduling: a household may pick a date + time slot, or leave
// both empty ("Flexible"). The backend requires date and slot together
// or both empty, and rejects dates in the past.

export const SCHEDULE_SLOTS = [
  { value: "MORNING", label: "Morning", range: "9–12" },
  { value: "AFTERNOON", label: "Afternoon", range: "12–3" },
  { value: "EVENING", label: "Evening", range: "3–6" },
];

export function slotLabel(slot) {
  const found = SCHEDULE_SLOTS.find((s) => s.value === slot);
  return found ? `${found.label} ${found.range}` : "";
}

// Local (not UTC) today as YYYY-MM-DD, for the date input's min and for
// past-date validation in the user's own timezone.
export function todayISO() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// "28 Dec · Morning 9–12", or "Flexible" when no schedule was chosen
// (including old pickups that predate scheduling).
export function formatSchedule(pickup) {
  const date = pickup?.scheduled_date;
  const slot = pickup?.scheduled_slot;
  if (!date && !slot) return "Flexible";
  let datePart = "";
  if (date) {
    const [y, m, d] = String(date).slice(0, 10).split("-").map(Number);
    if (y && m && d) {
      datePart = new Date(y, m - 1, d).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      });
    }
  }
  const slotPart = slotLabel(slot);
  return [datePart, slotPart].filter(Boolean).join(" · ") || "Flexible";
}
