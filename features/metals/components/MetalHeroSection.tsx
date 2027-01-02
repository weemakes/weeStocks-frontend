import Link from "next/link";
import Image from "next/image";
import {
  MapPin,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  RotateCw,
  Gem,
  Coins,
  Layers,
  Scale,
  CircleDot,
} from "lucide-react";
import type { City, Metal } from "../types";
import { METAL_CONFIG } from "../types";
import { formatPrice } from "../utils";
import { MetalSelector } from "./MetalSelector";
import { CitySelector } from "./CitySelector";

export interface HeroRateItem {
  label: string;
  price?: number;
  sublabel?: string;
  iconKey: "ring" | "gem" | "bar" | "coins" | "cube";
}

interface MetalHeroSectionProps {
  metal: Metal;
  city: City;
  popularCities: City[];
  isNational?: boolean;
  updatedAt: string;
  heroTitle: string;
  heroSubtitle: string;
  featuredLabel: string;
  featuredBadge: string;
  featuredPrice?: number;
  featuredChangeValue?: number;
  featuredChangePct?: number;
  otherRatesTitle: string;
  otherRates: HeroRateItem[];
}

function RateIcon({ iconKey, metal }: { iconKey: HeroRateItem["iconKey"]; metal: Metal }) {
  const color =
    metal === "gold"
      ? "text-[#B68214] dark:text-[#FCD34D]"
      : metal === "silver"
      ? "text-slate-500 dark:text-slate-300"
      : "text-sky-600 dark:text-sky-400";
  const cls = `w-3.5 h-3.5 shrink-0 ${color}`;
  switch (iconKey) {
    case "ring":
      return <CircleDot className={cls} />;
    case "gem":
      return <Gem className={cls} />;
    case "coins":
      return <Coins className={cls} />;
    case "cube":
      return <Layers className={cls} />;
    default:
      return <Scale className={cls} />;
  }
}

export function MetalHeroSection({
  metal,
  city,
  popularCities,
  isNational = false,
  updatedAt,
  heroTitle,
  heroSubtitle,
  featuredLabel,
  featuredBadge,
  featuredPrice,
  featuredChangeValue,
  featuredChangePct,
  otherRatesTitle,
  otherRates,
}: MetalHeroSectionProps) {
  const metalConfig = METAL_CONFIG[metal];
  const citySlug = city.slug || city.name.toLowerCase();

  const barImage =
    metal === "gold"
      ? "/images/metals/gold-bars.jpg"
      : metal === "silver"
      ? "/images/metals/silver-bars.jpg"
      : "/images/metals/platinum-bars.jpg";

  const featuredCardTheme =
    metal === "gold"
      ? "bg-gradient-to-br from-[#FFF9E8] via-[#FCECC0] to-[#F3CD70] dark:from-[#2C210B] dark:via-[#3A2B0E] dark:to-[#513B12] border-[#E7C873]/80 dark:border-amber-500/35"
      : metal === "silver"
      ? "bg-gradient-to-br from-[#FFFFFF] via-[#F1F5F9] to-[#DCE4EE] dark:from-slate-900 dark:via-slate-800 dark:to-slate-700/80 border-slate-300/80 dark:border-slate-600/60"
      : "bg-gradient-to-br from-[#F0F9FF] via-[#E0F2FE] to-[#BAE6FD] dark:from-[#0C2538] dark:via-[#0F324B] dark:to-[#134263] border-sky-300/80 dark:border-sky-500/35";

  const badgeTheme =
    metal === "gold"
      ? "bg-[#F3DC9A]/80 text-[#6F4C00] border-[#DFBC60]/80 dark:bg-amber-400/20 dark:text-[#FCD34D] dark:border-amber-400/35"
      : metal === "silver"
      ? "bg-slate-200/80 text-slate-700 border-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600"
      : "bg-sky-200/70 text-sky-900 border-sky-300 dark:bg-sky-400/20 dark:text-sky-200 dark:border-sky-400/35";

  const activeHubTheme =
    metal === "gold"
      ? "bg-[#F9E7B6] text-[#5B3D00] border-[#E2BE5D] dark:bg-amber-500/25 dark:text-[#FCD34D] dark:border-amber-400/50 font-bold"
      : metal === "silver"
      ? "bg-slate-200 text-slate-900 border-slate-300 dark:bg-slate-700 dark:text-white dark:border-slate-500 font-bold"
      : "bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-500/25 dark:text-sky-200 dark:border-sky-400/50 font-bold";

  const updatedLabel = new Date(updatedAt).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });

  const hasChange =
    typeof featuredChangeValue === "number" &&
    Number.isFinite(featuredChangeValue) &&
    featuredChangeValue !== 0;
  const isUp = (featuredChangeValue || 0) > 0;
  const isDown = (featuredChangeValue || 0) < 0;

  return (
    <div className="space-y-1.5 sm:space-y-2.5">
      {/* 1. Compact Seamless Hero Header (no overflow-hidden here so CitySelector dropdown floats cleanly) */}
      <div className="relative z-30 py-0 sm:py-1">
        {/* Desktop seamless background bullion image below the top status row */}
        <div
          className="pointer-events-none hidden sm:block absolute top-6 -bottom-1 right-0 w-[44%] lg:w-[34%] overflow-hidden"
          style={{
            WebkitMaskImage: "linear-gradient(to left, black 55%, transparent 100%)",
            maskImage: "linear-gradient(to left, black 55%, transparent 100%)",
          }}
        >
          <Image
            src={barImage}
            alt={`${metalConfig.displayName} bullion bars`}
            fill
            priority
            sizes="(max-width: 1024px) 44vw, 34vw"
            className="object-cover object-right-bottom opacity-95 dark:opacity-35 mix-blend-multiply dark:mix-blend-normal"
          />
        </div>

        <div className="relative z-10 flex flex-col gap-1 sm:gap-2">
          {/* Breadcrumb (+ compact CitySelector pill on mobile right side to save a full row!) */}
          <div className="flex items-center justify-between gap-2 text-[11px] order-1">
            <div className="flex items-center gap-1.5 text-muted flex-wrap min-w-0">
              <Link href="/" className="hover:text-ink transition-colors">
                Home
              </Link>
              <span>/</span>
              {isNational ? (
                <span className="text-ink font-semibold">{metalConfig.displayName}</span>
              ) : (
                <>
                  <Link href={`/${metal}`} className="hover:text-ink transition-colors">
                    {metalConfig.displayName}
                  </Link>
                  <span>/</span>
                  <span className="text-ink font-semibold truncate">{city.name}</span>
                </>
              )}
            </div>

            {/* Mobile CitySelector pill (right side of breadcrumb — saves 40px height!) */}
            <div className="sm:hidden shrink-0">
              <CitySelector currentCity={city} popularCities={popularCities} metal={metal} compact />
            </div>

            {/* Desktop Live Status Row */}
            <div className="hidden sm:flex items-center justify-end gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-medium shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Spot Market
              </span>
              <span className="text-line">|</span>
              <span className="inline-flex items-center gap-1.5 text-muted tabular-nums">
                <span>Updated: {updatedLabel}</span>
                <RotateCw className="w-3 h-3 text-quiet" />
              </span>
            </div>
          </div>

          {/* Title & Subtitle (Full 2-line wrap on mobile, crisp 1-line on desktop) */}
          <div className="max-w-2xl order-2">
            <h1 className="text-[1.25rem] sm:text-[1.7rem] lg:text-[1.9rem] font-semibold text-slate-900 dark:text-white tracking-[-0.02em] leading-tight">
              {heroTitle}
            </h1>
            <p className="text-[10.5px] sm:text-[13px] font-normal text-slate-500 dark:text-slate-400 mt-0.5 leading-tight sm:truncate">
              {heroSubtitle}
            </p>
          </div>

          {/* Mobile Live Status Row (Below subtitle, matching mockup!) */}
          <div className="flex sm:hidden items-center justify-between gap-2 text-[11px] order-3">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-medium shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Spot Market
            </span>
            <span className="inline-flex items-center gap-1 text-muted tabular-nums">
              <span>Updated: {updatedLabel}</span>
              <RotateCw className="w-3 h-3 text-quiet" />
            </span>
          </div>

          {/* Metal Pills (+ Desktop City Dropdown Row) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5 order-4">
            <MetalSelector currentMetal={metal} citySlug={isNational ? undefined : citySlug} />
            <div className="hidden sm:block sm:mr-auto sm:ml-4 lg:ml-0 lg:mr-[28%] xl:mr-[30%]">
              <CitySelector currentCity={city} popularCities={popularCities} metal={metal} />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Compact Featured Price Card + Other Rates Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5 sm:gap-3 items-stretch">
        {/* Left Featured Card */}
        <div
          className={`relative overflow-hidden lg:col-span-4 rounded-xl sm:rounded-2xl border px-3 py-2 sm:px-5 sm:py-3.5 flex flex-col justify-between shadow-sm ${featuredCardTheme}`}
        >
          {/* Seamless blended gold bars on mobile right side */}
          <div
            className="pointer-events-none sm:hidden absolute right-0 top-0 bottom-0 w-[52%]"
            style={{
              WebkitMaskImage: "linear-gradient(to left, black 48%, transparent 100%)",
              maskImage: "linear-gradient(to left, black 48%, transparent 100%)",
            }}
          >
            <Image
              src={barImage}
              alt={`${metalConfig.displayName} bars`}
              fill
              sizes="52vw"
              className="object-cover object-right-bottom opacity-95 dark:opacity-45 mix-blend-multiply dark:mix-blend-normal"
            />
          </div>

          <div className="relative z-10 flex items-center gap-2 flex-wrap">
            <span className="text-xs sm:text-[13px] font-medium text-slate-800 dark:text-slate-100">
              {featuredLabel}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${badgeTheme}`}
            >
              {featuredBadge}
            </span>
          </div>

          <div className="relative z-10 mt-1 sm:mt-1.5">
            <div className="text-[1.55rem] sm:text-[2.15rem] font-semibold text-[#231B10] dark:text-white tracking-[-0.02em] tabular-nums leading-none">
              {formatPrice(featuredPrice)}
            </div>
            <div className="mt-1 sm:mt-1.5 flex items-center gap-1.5 text-[11px] sm:text-xs font-medium tabular-nums">
              {hasChange ? (
                <span
                  className={`inline-flex items-center gap-1 ${
                    isUp
                      ? "text-emerald-700 dark:text-emerald-400"
                      : isDown
                      ? "text-rose-700 dark:text-rose-400"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {isUp ? (
                    <ArrowUp className="w-3.5 h-3.5" />
                  ) : isDown ? (
                    <ArrowDown className="w-3.5 h-3.5" />
                  ) : null}
                  <span>
                    {isUp ? "+" : "-"}
                    {formatPrice(Math.abs(featuredChangeValue!))}
                    {typeof featuredChangePct === "number" && Number.isFinite(featuredChangePct)
                      ? ` (${featuredChangePct > 0 ? "+" : ""}${featuredChangePct.toFixed(2)}%)`
                      : ""}
                  </span>
                  <span className="font-medium text-slate-700/80 dark:text-slate-300/80">
                    Today
                  </span>
                </span>
              ) : (
                <span className="text-xs font-medium text-slate-700/80 dark:text-slate-300/80">
                  Live spot benchmark · Excl. 3% GST
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Other Rates Card */}
        <div className="lg:col-span-8 rounded-xl sm:rounded-2xl border border-line/80 bg-white dark:bg-slate-900/75 px-2.5 py-2 sm:px-5 sm:py-3.5 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-1 sm:mb-2">
            <h2 className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">{otherRatesTitle}</h2>
            <a
              href="#rate-matrix"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#B68214] dark:text-[#FCD34D] hover:opacity-80 transition-opacity shrink-0"
            >
              <span>View All</span>
              <span className="hidden sm:inline">Rates</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Mobile: exact 4-column compact grid matching target mockup */}
          <div className="grid grid-cols-4 gap-1 md:hidden">
            {otherRates.slice(0, 4).map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-line/70 bg-panel/20 px-1.5 py-1.5 flex flex-col min-w-0"
              >
                <div className="flex items-start gap-0.5 text-[9px] text-muted font-medium leading-tight min-h-[22px]">
                  <RateIcon iconKey={item.iconKey} metal={metal} />
                  <span className="leading-tight">{item.label.replace(" (24K)", "").replace(" Grams", "g").replace(" Gram", "g")}</span>
                </div>
                <div className="text-[11px] font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1 leading-none tracking-[-0.02em] truncate">
                  {formatPrice(item.price)}
                </div>
                {item.sublabel ? (
                  <span className="text-[8px] text-quiet mt-0.5 block truncate">
                    {item.sublabel.replace(" Purity", "")}
                  </span>
                ) : (
                  <span className="text-[8px] text-transparent mt-0.5 block select-none">-</span>
                )}
              </div>
            ))}
          </div>

          {/* Desktop: crisp 5-column hairline-divided row */}
          <div className="hidden md:grid md:grid-cols-5 divide-x divide-line/60">
            {otherRates.map((item, idx) => (
              <div
                key={item.label}
                className={`px-3.5 ${idx === 0 ? "pl-0" : ""} ${
                  idx === otherRates.length - 1 ? "pr-0" : ""
                } flex flex-col justify-center`}
              >
                <div className="flex items-center gap-1.5 text-[11px] text-muted font-medium">
                  <RateIcon iconKey={item.iconKey} metal={metal} />
                  <span className="truncate">{item.label}</span>
                </div>
                <div className="text-[1.05rem] font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1 leading-tight tracking-[-0.01em]">
                  {formatPrice(item.price)}
                </div>
                {item.sublabel ? (
                  <span className="text-[10px] text-quiet mt-0.5 block">{item.sublabel}</span>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Top Hubs City Pills (Desktop/Tablet only so mobile stays compact like mockup) */}
      <div className="hidden sm:flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs">
        <span className="text-slate-700 dark:text-slate-200 font-medium text-xs shrink-0 mr-0.5">Top Hubs:</span>
        {isNational && (
          <Link
            href={`/${metal}`}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs whitespace-nowrap transition-all ${activeHubTheme}`}
          >
            <MapPin className="w-3 h-3 shrink-0" />
            <span>India</span>
          </Link>
        )}
        {popularCities.map((c) => {
          const slug = c.slug || c.name.toLowerCase();
          const isSelected = !isNational && slug.toLowerCase() === citySlug.toLowerCase();
          return (
            <Link
              key={slug}
              href={`/${metal}/${slug}`}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs whitespace-nowrap transition-all ${
                isSelected
                  ? activeHubTheme
                  : "bg-white dark:bg-slate-900/70 border-line/80 text-body hover:text-ink hover:bg-well/70 font-medium"
              }`}
            >
              {isSelected && <MapPin className="w-3 h-3 shrink-0" />}
              <span>{c.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
