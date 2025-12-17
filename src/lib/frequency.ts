import { startOfDay, startOfWeek, startOfMonth, isAfter } from "date-fns";
export type Frequency = "daily" | "weekly" | "monthly";
export function isDue(frequency: Frequency, last?: Date | null): boolean {
  if (!last) return true;
  const now = new Date();
  if (frequency === "daily") return isAfter(startOfDay(now), startOfDay(last));
  if (frequency === "weekly") return isAfter(startOfWeek(now, { weekStartsOn: 1 }), startOfWeek(last, { weekStartsOn: 1 }));
  return isAfter(startOfMonth(now), startOfMonth(last));
}
