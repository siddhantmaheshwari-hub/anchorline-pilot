import type { Metadata } from "next";
import Link from "next/link";
import { BrokerNotice, Card, Checks, Figures, Masthead, RulesNotice, Stat } from "../../components/ui";
import { getPilot, START, TARGET_TRADES, type TradeRow } from "../../lib/dashboard/data";
import { EXIT_LABEL, pct, signedUsd, tone, usd } from "../../lib/dashboard/format";
import { bestAndWorst, gapText, ownerSummary } from "../../lib/dashboard/words";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Owner summary" };

function Trade({ label, t, none }: { label: string; t: TradeRow | null; none: string }) {
  return (
    <div className="rounded-xl bg-ground/70 p-5 ring-1 ring-inset ring-line/70">
      <h3 className="text-[13px] font-medium text-muted">{label}</h3>
      {t ? <><p className="figure mt-1.5 text-[26px] leading-tight">{t.ticker} <span className={tone(t.returnPct)}>{pct(t.returnPct)}</span></p>
        <p className="mt-0.5 text-sm text-muted">{signedUsd(t.pnl ?? 0)}. {t.exitReason ? EXIT_LABEL[t.exitReason] : ""}</p>
        <p className="mt-3 text-sm leading-snug"><a href={t.url} target="_blank" rel="noopener noreferrer" className="link">{t.headline}<span className="sr-only"> (opens in a new tab)</span></a></p></>
        : <p className="mt-1 text-sm">{none}</p>}
    </div>
  );
}

export default async function Owner() {
  const p = await getPilot();
  const { best, worst } = bestAndWorst(p.trades);
  const failed = p.checks.filter((c) => c.ok === false).length, unknown = p.checks.filter((c) => c.ok === null).length;
  return (
    <>
      <Masthead title="Owner summary for Mr Anand" p={p}>
        <p className="mt-12 text-sm font-medium text-white/70">Portfolio value</p>
        <p className="display mt-1 text-6xl font-semibold sm:text-8xl">{usd(p.equity, 0)}</p>
        <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-white/85">{ownerSummary(p, START)}</p>
      </Masthead>
      <Figures cols={3}>
        <Stat label="Total return" value={pct(p.totalReturnPct)} help="From $100,000" className={tone(p.totalReturnPct)} />
        <Stat label="Against the US market" value={gapText(p)} help={`S&P 500 (SPY) ${pct(p.spyReturnPct)}`} className={p.spyReturnPct === null ? "text-ink" : tone(p.totalReturnPct - p.spyReturnPct)} />
        <Stat label="Trades completed" value={`${p.completed} of ${TARGET_TRADES}`} help={`${p.trades.length - p.completed} open now`} />
      </Figures>
      <BrokerNotice p={p} /><RulesNotice change={p.latestChange} />
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        <Card title="Best and worst trade"><div className="grid gap-4 sm:grid-cols-2">
          <Trade label="Best" t={best} none="Nothing has been sold yet." />
          <Trade label="Worst" t={worst} none={best ? "Only one trade has been sold so far." : "Nothing has been sold yet."} />
        </div></Card>
        <Card title="What keeps the risk in check" note={failed ? `${failed} of ${p.checks.length} limits ${failed === 1 ? "is" : "are"} broken right now.` : unknown ? `${unknown} of ${p.checks.length} limits could not be checked just now.` : "Every limit is being kept right now. The black tick is the limit."}><Checks checks={p.checks} /></Card>
      </div>
      <p className="mt-8 text-sm"><Link href="/karthik" className="link font-medium">See every trade and its reason →</Link></p>
    </>
  );
}
