import type { ReactNode } from "react";
import type { Check, Pilot } from "../lib/dashboard/data";
import { ist } from "../lib/time";

export function Card({ title, note, children, className = "" }: { title?: string; note?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card min-w-0 p-5 sm:p-7 ${className}`}>
      {title && <h2 className="text-[17px] font-semibold tracking-tight">{title}</h2>}
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      <div className={title ? "mt-6" : ""}>{children}</div>
    </section>
  );
}

/**
 * A page's title on the dark field. `children` holds the page's headline figure, if it has one. The figures
 * panel that follows rises into the bottom of the field.
 */
export function Masthead({ title, p, aside, children }: { title: string; p: Pilot; aside?: ReactNode; children?: ReactNode }) {
  return (
    <div className="masthead on-hull -mt-8 pb-24 pt-10 sm:-mt-10 sm:pb-28 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="display text-4xl font-semibold sm:text-5xl">{title}</h1>
          <AsOf p={p} dark />
        </div>
        {aside}
      </div>
      {children}
    </div>
  );
}

/** The figures panel: one surface, cells divided by hairlines. Sits over the bottom of the masthead. */
export function Figures({ children, cols = 4 }: { children: ReactNode; cols?: 3 | 4 }) {
  return (
    <dl className={`card relative -mt-16 grid grid-cols-2 gap-px overflow-hidden bg-line sm:-mt-20 ${cols === 4 ? "md:grid-cols-4" : "md:grid-cols-3"} [&>div]:bg-surface [&>div]:p-5 sm:[&>div]:p-6`}>
      {children}
    </dl>
  );
}

/** A labelled figure. `help` is always readable, never hidden in a hover. */
export function Stat({ label, value, help, className = "text-ink" }: { label: string; value: string; help: string; className?: string }) {
  return (
    <div>
      <dt className="text-[13px] font-medium text-muted">{label}</dt>
      <dd className={`figure mt-1.5 text-[26px] leading-tight sm:text-[28px] ${className}`}>{value}</dd>
      <dd className="mt-1 text-xs text-muted">{help}</dd>
    </div>
  );
}

export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return <div className="rounded-xl border border-dashed border-line bg-ground/60 px-6 py-9"><p className="font-medium">{title}</p><p className="mt-1 max-w-prose text-sm text-muted">{children}</p></div>;
}

const TONES = { plain: "bg-ground text-ink ring-line", sea: "bg-sea-wash text-sea-deep ring-sea/20", caution: "bg-caution-wash text-caution ring-caution/20", bad: "bg-loss-wash text-loss ring-loss/20" };
export const Tag = ({ children, tone = "plain" }: { children: ReactNode; tone?: keyof typeof TONES }) =>
  <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[tone]}`}>{children}</span>;

export function Outcome({ ok }: { ok: boolean | null }) {
  return ok === null ? <Tag tone="caution">? Not checked</Tag> : ok ? <Tag tone="sea">✓ Within</Tag> : <Tag tone="caution">✕ Broken</Tag>;
}

/**
 * The anchor line: a measured figure drawn against the limit that holds it. The tick is the rule; the bar must stay
 * on the right side of it. Decorative for screen readers, because the same figures are in the text beside it.
 */
function Line({ value, limit, max, kind }: NonNullable<Check["gauge"]>) {
  const at = (n: number) => `${Math.min(Math.max((n / max) * 100, 0), 100)}%`;
  const broken = kind === "max" ? value > limit : value < limit;
  const outside = kind === "max" ? { left: at(limit), right: 0 } : { left: 0, width: at(limit) };
  return (
    <div aria-hidden className="relative mt-2.5 h-5">
      <div className="absolute inset-x-0 top-[7px] h-1.5 rounded-full bg-ground ring-1 ring-inset ring-line" />
      <div className="absolute top-[7px] h-1.5 rounded-full bg-[repeating-linear-gradient(135deg,#c3ced8_0_1.5px,transparent_1.5px_5px)]" style={outside} />
      <div className={`absolute left-0 top-[7px] h-1.5 rounded-full ${broken ? "bg-caution" : "bg-sea"}`} style={{ width: at(value) }} />
      <div className="absolute top-0.5 h-4 w-0.5 -translate-x-1/2 rounded-full bg-ink" style={{ left: at(limit) }} />
    </div>
  );
}

export function Checks({ checks }: { checks: Check[] }) {
  return (
    <ul className="divide-y divide-line/70">
      {checks.map((c) => (
        <li key={c.key} className="py-4 first:pt-0 last:pb-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{c.label}{c.gauge && <span className="font-semibold">: {c.gauge.unit === "%" ? c.gauge.value.toFixed(1) : c.gauge.value}{c.gauge.unit}</span>}</p>
              <p className="mt-0.5 text-xs text-muted">{c.detail}</p>
            </div>
            <Outcome ok={c.ok} />
          </div>
          {c.gauge && <Line {...c.gauge} />}
        </li>
      ))}
    </ul>
  );
}

export const AsOf = ({ p, dark = false }: { p: Pilot; dark?: boolean }) => (
  <p className={`mt-3 text-sm ${dark ? "text-white/70" : "text-muted"}`}>
    Figures from {ist(p.loadedAt)}.{p.next ? ` Next: ${p.next.label.toLowerCase()}, around ${ist(p.next.at)}.` : " The pilot has finished."}
  </p>
);

export const BrokerNotice = ({ p }: { p: Pilot }) => p.brokerOk ? null : (
  <p role="status" className="mt-6 rounded-xl bg-caution-wash px-4 py-3 text-sm text-caution ring-1 ring-inset ring-caution/15">The broker is not answering right now. Money figures below are from the last saved record and may be out of date.</p>
);

/** Stays up once the investment head changes a rule, so nobody reads old limits into new trades. */
export const RulesNotice = ({ change }: { change: Pilot["latestChange"] }) => change && (
  <p role="status" className="mt-6 rounded-xl border-l-[3px] border-sea bg-surface px-4 py-3 text-sm text-ink ring-1 ring-inset ring-line">
    <strong className="font-semibold text-sea-deep">Rules updated {ist(change.at)} by the investment head (version {change.version}).</strong>{" "}<span className="text-muted">{change.summary}</span>
  </p>
);
