import { sql } from "../db";
import type { Job, RunState } from "./state";

const DAY: { job: Job; slot: number; label: string }[] = [
  { job: "premarket", slot: 1, label: "pre-market" }, { job: "intraday", slot: 1, label: "first intraday" }, { job: "intraday", slot: 2, label: "second intraday" },
  { job: "preclose", slot: 1, label: "pre-close" }, { job: "postclose", slot: 1, label: "post-close" },
];

/** The run that should have finished just before this one. */
export function previousRun(job: Job, slot: number, today: string, calendar: readonly string[]) {
  const i = DAY.findIndex((d) => d.job === job && d.slot === slot);
  if (i > 0) return { ...DAY[i - 1]!, date: today };
  const date = calendar[calendar.indexOf(today) - 1];
  return date ? { ...DAY.at(-1)!, date } : null;
}

/** Records honestly that a scheduled run was missed. Its work is recovered by syncing and overdue exits. */
export async function noteMissedRun(s: RunState, calendar: readonly string[]): Promise<void> {
  const prev = previousRun(s.job, s.slot, s.today, calendar);
  if (!prev) return;
  const [r] = await sql`select exists (select 1 from runs where not dry_run and status = 'success' and id <> ${s.runId} and trade_date <= ${prev.date}) as live_before,
    exists (select 1 from runs where not dry_run and status = 'success' and job = ${prev.job} and slot = ${prev.slot} and trade_date = ${prev.date}) as done`;
  if (r!.live_before && !r!.done) s.notes.push(`The ${prev.label} run on ${prev.date} did not complete. This run checked for anything it left undone.`);
}

/**
 * True once this job has nothing left to do: the last day has passed and the account is empty. The timers keep
 * firing after that, and each one would send another report or wrap-up. Email replies carry on, a leftover
 * holding is still sold, and a wrap-up that never went out is still sent.
 */
export function pilotFinished(x: { job: Job; today: string; pilotEnd: string; empty: boolean; wrapUpSent: boolean }): boolean {
  if (x.job === "inbox" || x.today <= x.pilotEnd || !x.empty) return false;
  return x.job !== "postclose" || x.wrapUpSent;
}

/** Earliest New York time for the report: 17:30 IST in winter, well before the 19:03 start. */
const PREMARKET_FROM = "07:00";

/**
 * Why this job must not run now, or null. GitHub can start a timer many hours late, on the next trading
 * day. Without this check that run takes the new day's lock, so the real one is skipped: a report built on
 * old news, or the final wrap-up email sent before the last day has traded. Times are New York HH:MM.
 */
export function wrongTime(job: Job, ny: string, close: string): string | null {
  if (job === "premarket" && ny < PREMARKET_FROM) return `it is ${ny} in New York, too early for today's report. A late timer probably started this`;
  if (job === "postclose" && ny < close) return `today's session has not closed yet (${ny} in New York, close ${close}). A late timer probably started this`;
  return null;
}
