import { getMetalHistoryData, getMetalLast10Days } from "../api";
import type { Metal } from "../types";
import { METAL_CONFIG } from "../types";
import { HistoryChartSection, type SummaryStatItem } from "./HistoryChartSection";
import { Last10DaysTable } from "./Last10DaysTable";

interface MetalHistoryProps {
  metal: Metal;
  cityId: number;
  citySlug: string;
  cityName?: string;
  livePriceForUnit?: number;
}

function computeDelta(current?: number, past?: number): { value?: number; pct?: number } {
  if (
    typeof current !== "number" ||
    typeof past !== "number" ||
    !Number.isFinite(current) ||
    !Number.isFinite(past) ||
    past <= 0
  ) {
    return {};
  }
  const value = current - past;
  const pct = (value / past) * 100;
  return { value, pct };
}

export async function MetalHistorySection({
  metal,
  citySlug,
  cityName,
  livePriceForUnit,
}: MetalHistoryProps) {
  const config = METAL_CONFIG[metal];
  if (!config.historyEnabled) return null;

  const purity = metal === "gold" ? config.defaultPurity : undefined;
  const unit = config.defaultUnit;
  const duration = config.defaultDuration;

  const [history, monthlyHistory] = await Promise.all([
    getMetalHistoryData({
      citySlug,
      metal,
      unit,
      purity,
      duration,
    }).catch((error) => {
      console.error(`Failed to fetch initial history data for ${metal}:`, error);
      return null;
    }),
    getMetalHistoryData({
      citySlug,
      metal,
      unit,
      purity,
      duration: "1m",
    }).catch(() => null),
  ]);

  // Compute Today's, 7-Day, and 30-Day changes from real historical points
  const monthlyPoints = (monthlyHistory?.data || []).filter(
    (p) => typeof p.value === "number" && Number.isFinite(p.value) && p.value > 0,
  );
  const currentVal =
    typeof livePriceForUnit === "number" && livePriceForUnit > 0
      ? livePriceForUnit
      : monthlyPoints[monthlyPoints.length - 1]?.value;

  const yesterdayVal =
    monthlyPoints.length >= 2 ? monthlyPoints[monthlyPoints.length - 2]?.value : undefined;
  const day7Val =
    monthlyPoints.length >= 8
      ? monthlyPoints[monthlyPoints.length - 8]?.value
      : monthlyPoints[0]?.value;
  const day30Val = monthlyPoints.length >= 2 ? monthlyPoints[0]?.value : undefined;

  const todayDelta = computeDelta(currentVal, yesterdayVal);
  const weekDelta = computeDelta(currentVal, day7Val);
  const monthDelta = computeDelta(currentVal, day30Val);

  const summaryStats: SummaryStatItem[] = [
    { label: "Today's Change", value: todayDelta.value, pct: todayDelta.pct },
    { label: "7 Days Change", value: weekDelta.value, pct: weekDelta.pct },
    { label: "30 Days Change", value: monthDelta.value, pct: monthDelta.pct },
  ];

  // Sync the last chart point with the live hero rate if same calendar date so they never mismatch
  const rawPoints = history?.data ?? [];
  const chartPoints = [...rawPoints];
  if (
    chartPoints.length > 0 &&
    typeof livePriceForUnit === "number" &&
    livePriceForUnit > 0
  ) {
    chartPoints[chartPoints.length - 1] = {
      ...chartPoints[chartPoints.length - 1],
      value: livePriceForUnit,
    };
  }

  return (
    <HistoryChartSection
      key={`${metal}-${citySlug}`}
      metal={metal}
      citySlug={citySlug}
      cityName={cityName}
      initialData={chartPoints}
      initialPurity={purity}
      initialUnit={unit}
      initialDuration={duration}
      summaryStats={summaryStats}
    />
  );
}

export async function MetalLast10DaysSection({ metal, cityId }: MetalHistoryProps) {
  const history = await getMetalLast10Days(cityId, metal).catch((error) => {
    console.error(`Failed to fetch recent ${metal} prices for city ${cityId}:`, error);
    return { metal, cityId, data: [] };
  });

  return <Last10DaysTable data={history} />;
}
