/**
 * Date utilities to avoid UTC timezone shifting bugs.
 * Always formats and parses dates in the user's local timezone.
 */

export function getLocalDateString(dateInput = new Date()) {
  const d = new Date(dateInput);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Compare calendar days in local time (ignores clock time). */
export function isAfterToday(dateInput) {
  const d = new Date(dateInput);
  const today = new Date();
  const dayOnly = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return dayOnly > todayOnly;
}
