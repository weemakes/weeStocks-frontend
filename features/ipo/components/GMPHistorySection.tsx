import { Flame, Star } from "lucide-react";
import type { IPOGmpHistoryData } from "../types";
import { GMPHistoryModal, HistoryChart } from "./GMPHistoryModal";
import { shortIpoDate } from "./IpoTimeline";

export function GMPHistorySection({ slug, companyName, rating, data, lotSize }: { slug: string; companyName: string; rating: number; data: IPOGmpHistoryData | null; lotSize?: number | null }) {
  const recent = (data?.history ?? []).filter(item => Number.isFinite(item.gmp_value))
    .sort((a, b) => b.snapshot_date.localeCompare(a.snapshot_date)).slice(0, 7);

  return (
    <section id="market-data" className="h-full scroll-mt-32 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-lg md:p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-amber-500 dark:text-amber-400" />
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{companyName} IPO GMP History</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Recent daily premiums</span>
          </div>
        </div>
        {rating > 0 && <span className="hidden items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300 sm:flex">
          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />{rating}/5 Rating
        </span>}
      </div>

      {recent.length ? (
        <>
          <div className="flex items-baseline gap-3">
            <strong className="text-base tabular-nums">₹{recent[0].gmp_value}</strong>
            <span className="text-xs text-slate-500 dark:text-slate-400">{shortIpoDate(recent[0].snapshot_date)}</span>
          </div>
          <HistoryChart history={[...recent].reverse()} />
        </>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950/60">No GMP history has been recorded for this IPO yet.</div>
      )}

      <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-950/60">
        <div><p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Daily records</p><p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Price, premium and subscription by date.</p></div>
        <GMPHistoryModal slug={slug} companyName={companyName} initialData={data} lotSize={lotSize} />
      </div>
    </section>
  );
}
