"use client";

/**
 * HistoryChartSection Component
 * Matches the split Historical Price Trend + Price Summary layout
 */

import { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { TrendingUp, Calendar } from "lucide-react";
import type {
  Metal,
  MetalPurity,
  MetalUnit,
  ChartDuration,
  ChartPoint,
} from "../types";
import { METAL_CONFIG, CHART_DURATIONS } from "../types";
import { formatPrice } from "../utils";

const HistoryChart = dynamic(
  () => import("./HistoryChart").then((module) => module.HistoryChart),
  {
    ssr: false,
    loading: () => <div className="skeleton h-80 rounded-2xl" aria-label="Loading price chart" />,
  }
);

export interface SummaryStatItem {
  label: string;
  value?: number;
  pct?: number;
}

interface HistoryChartSectionProps {
  metal: Metal;
  citySlug: string;
  cityName?: string;
  initialData: ChartPoint[];
  initialPurity?: MetalPurity;
  initialUnit: MetalUnit;
  initialDuration: ChartDuration;
  summaryStats?: SummaryStatItem[];
}

export function HistoryChartSection({
  metal,
  citySlug,
  cityName,
  initialData,
  initialPurity,
  initialUnit,
  initialDuration,
  summaryStats,
}: HistoryChartSectionProps) {
  const metalConfig = METAL_CONFIG[metal];
  const historyUnits = metalConfig.historyUnits || metalConfig.units;

  const [purity, setPurity] = useState<MetalPurity | undefined>(
    metal === "gold" ? initialPurity : undefined
  );
  const [unit, setUnit] = useState<MetalUnit>(initialUnit);
  const [duration, setDuration] = useState<ChartDuration>(initialDuration);
  const [chartData, setChartData] = useState<ChartPoint[]>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFirstMount = useRef(true);

  const fetchChartData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        metal,
        citySlug,
        unit,
        duration,
      });

      if (metal === "gold" && purity) {
        params.append("purity", purity);
      }

      const response = await fetch(`/api/metals/history?${params.toString()}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Failed to fetch chart data");

      const result = await response.json();
      setChartData(result.data || []);
    } catch (err) {
      console.error("Failed to fetch chart data:", err);
      setError("Historical price data is currently unavailable for this timeframe.");
      setChartData([]);
    } finally {
      setLoading(false);
    }
  }, [metal, citySlug, unit, duration, purity]);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    fetchChartData();
  }, [unit, duration, purity, fetchChartData]);

  const activeDurationCls =
    metal === "gold"
      ? "bg-gradient-to-b from-[#D4A024] to-[#B68214] text-white shadow-xs"
      : metal === "silver"
      ? "bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 shadow-xs"
      : "bg-sky-600 text-white shadow-xs";

  const accentIconCls =
    metal === "gold"
      ? "text-[#B68214] dark:text-[#FCD34D]"
      : metal === "silver"
      ? "text-slate-500 dark:text-slate-300"
      : "text-sky-600 dark:text-sky-400";

  const unitLabel =
    unit === "1g"
      ? "1 Gram"
      : unit === "8g"
      ? "8 Grams"
      : unit === "10g"
      ? "10 Grams"
      : unit === "100g"
      ? "100 Grams"
      : "1 Kilogram";

  const subtitle =
    metal === "gold"
      ? `${purity || "24K"} Gold (${unitLabel})${cityName ? ` – ${cityName}` : ""}`
      : `${metalConfig.displayName} (${unitLabel})${cityName ? ` – ${cityName}` : ""}`;

  const summarySubtitle =
    metal === "gold"
      ? `(${purity || "24K"}, ${unit})`
      : `(${unit})`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5 sm:gap-3 lg:gap-4 items-stretch lg:h-full lg:min-h-0">
      {/* Left: Historical Price Trend Chart Card */}
      <div className="lg:col-span-9 rounded-xl sm:rounded-2xl border border-line/80 bg-white dark:bg-slate-900/75 p-2 sm:p-4 shadow-sm flex flex-col lg:min-h-0">
        <div className="flex items-start sm:items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex items-start gap-1.5 min-w-0">
            <div className={`mt-0.5 shrink-0 ${accentIconCls}`}>
              <TrendingUp className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                <h2 className="text-[12px] sm:text-[15px] font-semibold text-slate-800 dark:text-slate-100 leading-tight whitespace-nowrap tracking-[-0.01em]">
                  Historical Price Trend
                </h2>
                <span className="text-[9.5px] sm:text-[11px] text-muted truncate">{subtitle}</span>
              </div>
              {/* Desktop compact Purity & Unit pills inline */}
              <div className="hidden sm:flex flex-wrap items-center gap-2 mt-1">
                {metal === "gold" && metalConfig.purityOptions.length > 0 && (
                  <div className="inline-flex rounded-md border border-line/70 bg-panel/50 p-0.5">
                    {metalConfig.purityOptions.map((p) => {
                      const isSelected = purity === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPurity(p)}
                          className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all cursor-pointer ${
                            isSelected
                              ? "bg-amber-500/20 text-[#8F6400] dark:text-[#FCD34D]"
                              : "text-muted hover:text-ink"
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>
                )}
                <div className="inline-flex rounded-md border border-line/70 bg-panel/50 p-0.5">
                  {historyUnits.map((u) => {
                    const isSelected = unit === u;
                    return (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setUnit(u)}
                        className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all cursor-pointer ${
                          isSelected
                            ? "bg-amber-500/20 text-[#8F6400] dark:text-[#FCD34D]"
                            : "text-muted hover:text-ink"
                        }`}
                      >
                        {u}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Duration Pills — fits on same single row on 390px phone with zero overlap */}
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-slate-100/90 dark:bg-slate-950/70 border border-line/70 shrink-0">
            {CHART_DURATIONS.filter((d) => d !== "9m").map((d) => {
              const isSelected = duration === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDuration(d)}
                  className={`px-1 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-[11px] font-semibold uppercase transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? activeDurationCls
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chart Area */}
        <div className="mt-1 lg:flex-1 lg:min-h-0">
          {error && chartData.length === 0 ? (
            <div className="h-72 sm:h-80 flex items-center justify-center bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl">
              <div className="text-center px-4">
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-3">{error}</p>
                <button
                  onClick={fetchChartData}
                  className="px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 border border-sky-200 dark:border-sky-500/30 text-xs font-semibold text-sky-700 dark:text-sky-400 transition-colors"
                >
                  Retry Loading
                </button>
              </div>
            </div>
          ) : (
            <HistoryChart
              data={chartData}
              loading={loading}
              metal={metal}
              duration={duration}
            />
          )}
        </div>
        {/* Mobile compact Purity & Unit selectors neatly BELOW the chart */}
        <div className="flex sm:hidden flex-wrap items-center justify-center gap-2 mt-2 pt-2 border-t border-line/50">
          {metal === "gold" && metalConfig.purityOptions.length > 0 && (
            <div className="inline-flex rounded-md border border-line/70 bg-panel/40 p-0.5">
              {metalConfig.purityOptions.map((p) => {
                const isSelected = purity === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPurity(p)}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                      isSelected
                        ? "bg-amber-500/20 text-[#8F6400] dark:text-[#FCD34D]"
                        : "text-muted"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          )}
          <div className="inline-flex rounded-md border border-line/70 bg-panel/40 p-0.5">
            {historyUnits.map((u) => {
              const isSelected = unit === u;
              return (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                    isSelected
                      ? "bg-amber-500/20 text-[#8F6400] dark:text-[#FCD34D]"
                      : "text-muted"
                  }`}
                >
                  {u}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Price Summary Card (Stacked rows on desktop, divider-split 3-col on mobile) */}
      <div className="lg:col-span-3 rounded-xl sm:rounded-2xl border border-line/80 bg-white dark:bg-slate-900/75 px-2.5 py-2 sm:p-4 shadow-sm flex flex-col lg:min-h-0">
        <div className="mb-1.5 lg:mb-3 shrink-0">
          <h3 className="text-xs sm:text-[15px] font-semibold text-slate-800 dark:text-slate-100 leading-tight">
            Price Summary{" "}
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
              {summarySubtitle}
            </span>
          </h3>
        </div>

        <div className="grid grid-cols-3 lg:grid-cols-1 divide-x divide-line/60 lg:divide-x-0 gap-0 lg:gap-2.5 flex-1">
          {(summaryStats || []).map((stat, idx) => {
            const hasVal = typeof stat.value === "number" && Number.isFinite(stat.value);
            const isPos = (stat.value || 0) > 0;
            const isNeg = (stat.value || 0) < 0;
            const Icon = idx === 0 ? TrendingUp : Calendar;

            return (
              <div
                key={stat.label}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-1 lg:gap-2 px-2 first:pl-0 last:pr-0 lg:p-3 lg:rounded-xl lg:border lg:border-line/70 lg:bg-panel/35 lg:dark:bg-slate-950/40"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`hidden sm:inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/10 dark:bg-amber-400/10 shrink-0 ${accentIconCls}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-[11px] sm:text-xs font-medium text-muted truncate">
                    {stat.label}
                  </span>
                </div>

                <div
                  className={`text-xs sm:text-[13px] font-semibold tabular-nums lg:text-right leading-tight ${
                    !hasVal || stat.value === 0
                      ? "text-muted"
                      : isPos
                      ? "text-emerald-700 dark:text-emerald-400"
                      : isNeg
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-ink"
                  }`}
                >
                  {hasVal ? (
                    stat.value === 0 ? (
                      "Flat"
                    ) : (
                      <>
                        <span>
                          {isPos ? "+" : "-"}
                          {formatPrice(Math.abs(stat.value!))}
                        </span>
                        {typeof stat.pct === "number" && Number.isFinite(stat.pct) && (
                          <span className="block lg:inline lg:ml-1 text-[10px] sm:text-xs font-medium opacity-90">
                            ({stat.pct > 0 ? "+" : ""}
                            {stat.pct.toFixed(2)}%)
                          </span>
                        )}
                      </>
                    )
                  ) : (
                    "—"
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
