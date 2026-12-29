import { challengeTotalCents } from "./challenge";

const dayMs = 86_400_000;
const brasilia = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" });

export function challengeDay(date: Date) {
  return Date.parse(brasilia.format(date)) / dayMs;
}

export type Deposit = { date: string; cents: number };

export function forecastChallenge(active: Deposit[], today: number) {
  let saved = 0;
  let recent = 0;
  let previous = 0;
  let days = 0;
  const depositDays = new Set<number>();

  for (const { date, cents } of active) {
    // Demo entries already use calendar dates. Database entries include the time zone.
    const day = date.length === 10 ? Date.parse(date) / dayMs : challengeDay(new Date(date));
    const age = today - day;
    if (age < 0) continue;
    saved += cents;
    days = Math.min(90, Math.max(days, age + 1));
    if (age >= 90) continue;
    depositDays.add(day);
    if (age < 30) recent += cents;
    else previous += cents;
  }

  const remaining = challengeTotalCents - saved;
  if (remaining <= 0) return { status: "complete" } as const;
  if (days === 90 && depositDays.size === 0) return { status: "inactive" } as const;
  if (days < 7 || depositDays.size < 2) return { status: "early" } as const;

  // Weight both contributions and calendar days, including days with no deposits.
  const weightedDays = days + Math.min(days, 30);
  const weightedCents = 2 * recent + previous;
  const daysLeft = Math.ceil(remaining * weightedDays / weightedCents);
  return {
    status: "estimated",
    remaining,
    days,
    daysLeft,
    weekly: Math.round(weightedCents * 7 / weightedDays),
    finish: new Date((today + daysLeft) * dayMs),
  } as const;
}
