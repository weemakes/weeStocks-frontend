import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getCityBySlug,
  getPopularCities,
  getLatestMetalPrice,
  getMetalLast10Days,
} from "@/features/metals/api";
import {
  MetalHeroSection,
  MetalPriceTable,
  SmartMetalCalculator,
  MetalInvestorGuide,
  MetalHistorySection,
  MetalLast10DaysSection,
  type HeroRateItem,
} from "@/features/metals/components";
import { CityRatesSection } from "@/features/metals/components/CityRatesSection";
import { METAL_CONFIG, type Metal } from "@/features/metals/types";
import { normalizedPrice } from "@/features/metals/utils/prices";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://weestox.com";

interface MetalCityPageProps {
  params: Promise<{
    metal: string;
    citySlug: string;
  }>;
}

export async function generateMetadata({
  params,
}: MetalCityPageProps): Promise<Metadata> {
  const { metal, citySlug } = await params;

  const city = await getCityBySlug(citySlug);
  if (!city) {
    return {
      title: "City Not Found | WeeStox",
      robots: { index: false, follow: false },
    };
  }

  const metalConfig = METAL_CONFIG[metal as Metal];
  if (!metalConfig) {
    return {
      title: "Page Not Found | WeeStox",
      robots: { index: false, follow: false },
    };
  }

  const capitalizedCity = city.name;
  const metalName = metalConfig.displayName;
  const todayLabel = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  const title =
    metal === "gold"
      ? `${metalName} Rate in ${capitalizedCity} (${todayLabel}) — 22K & 24K`
      : metal === "silver"
      ? `${metalName} Rate in ${capitalizedCity} (${todayLabel}) — 1g & 1kg`
      : `${metalName} Price in ${capitalizedCity} (${todayLabel}) — Live`;
  const description =
    metal === "gold"
      ? `Live gold rate in ${capitalizedCity} today for 24K, 22K & 18K per gram & 10g. Historical charts, making charges, 3% GST calculator & Zakat Nisab.`
      : `Live ${metalName.toLowerCase()} rate in ${capitalizedCity} today per gram & 10g, with charts, 3% GST calculator & city-wise comparison.`;
  const canonicalPath = `/${metal}/${city.slug || citySlug}`;
  const ogImageUrl = `${SITE_URL}/og-image.png`;

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      type: "website",
      url: canonicalPath,
      siteName: "WeeStox",
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${metalName} Rate in ${capitalizedCity}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export const dynamic = "force-dynamic";

export default async function MetalCityPage({ params }: MetalCityPageProps) {
  const { metal: metalParam, citySlug } = await params;

  const metal = metalParam as Metal;
  const metalConfig = METAL_CONFIG[metal];
  if (!metalConfig) {
    notFound();
  }

  const [city, popularCities] = await Promise.all([
    getCityBySlug(citySlug),
    getPopularCities(),
  ]);
  if (!city) {
    notFound();
  }

  const [latestPrice, last10Days] = await Promise.all([
    getLatestMetalPrice(city.id, metal),
    getMetalLast10Days(city.id, metal).catch(() => null),
  ]);

  const isGold = metal === "gold";
  const rate1g_24K = normalizedPrice(latestPrice.prices, "1g", "24K");
  const rate10g_24K = normalizedPrice(latestPrice.prices, "10g", "24K");
  const rate10g_22K = normalizedPrice(latestPrice.prices, "10g", "22K");
  const rate10g_18K = normalizedPrice(latestPrice.prices, "10g", "18K");
  const rate8g_24K = normalizedPrice(latestPrice.prices, "8g", "24K");
  const rate100g_24K = normalizedPrice(latestPrice.prices, "100g", "24K");
  const rateSilver1g = normalizedPrice(latestPrice.prices, "1g");
  const rateSilver10g = normalizedPrice(latestPrice.prices, "10g");
  const rateSilver100g = normalizedPrice(latestPrice.prices, "100g");
  const rateSilver1kg = normalizedPrice(latestPrice.prices, "1kg");

  const featuredPrice = isGold ? rate10g_24K : metal === "silver" ? rateSilver1kg : rateSilver1g;
  const apiChange = latestPrice.prices.find((p) =>
    isGold
      ? p.purity === "24K" && p.unit === "10g"
      : p.unit === (metal === "silver" ? "1kg" : "1g")
  )?.change?.value;

  let featuredChangeValue = typeof apiChange === "number" && apiChange !== 0 ? apiChange : undefined;
  let featuredChangePct: number | undefined;

  if (featuredChangeValue === undefined && last10Days?.data && last10Days.data.length >= 2 && featuredPrice) {
    const yesterdayRow = last10Days.data[1] as unknown as Record<string, unknown>;
    const cell = isGold ? yesterdayRow?.["24K"] : yesterdayRow?.["1g"];
    const y1g =
      typeof cell === "object" && cell !== null && "price" in cell
        ? Number((cell as { price?: unknown }).price)
        : Number(cell);
    if (Number.isFinite(y1g) && y1g > 0) {
      const mult = isGold ? 10 : metal === "silver" ? 1000 : 1;
      const yesterdayPrice = y1g * mult;
      featuredChangeValue = featuredPrice - yesterdayPrice;
      featuredChangePct = (featuredChangeValue / yesterdayPrice) * 100;
    }
  } else if (featuredChangeValue !== undefined && featuredPrice && featuredPrice - featuredChangeValue > 0) {
    featuredChangePct = (featuredChangeValue / (featuredPrice - featuredChangeValue)) * 100;
  }

  const otherRates: HeroRateItem[] = isGold
    ? [
        { label: "22K (10g)", price: rate10g_22K, sublabel: "91.6% Purity", iconKey: "ring" },
        { label: "18K (10g)", price: rate10g_18K, sublabel: "75.0% Purity", iconKey: "gem" },
        { label: "1 Gram (24K)", price: rate1g_24K, iconKey: "bar" },
        { label: "8 Grams (24K)", price: rate8g_24K, iconKey: "coins" },
        { label: "100 Grams (24K)", price: rate100g_24K, iconKey: "cube" },
      ]
    : metal === "silver"
    ? [
        { label: "1 Gram", price: rateSilver1g, sublabel: "999 Spot", iconKey: "bar" },
        { label: "10 Grams", price: rateSilver10g, sublabel: "Retail Unit", iconKey: "coins" },
        { label: "100 Grams", price: rateSilver100g, sublabel: "Bar Unit", iconKey: "cube" },
        { label: "Nisab (595g)", price: rateSilver1g ? rateSilver1g * 595 : undefined, sublabel: "Zakat Check", iconKey: "ring" },
        { label: "Purity", price: undefined, sublabel: "999 Fine Silver", iconKey: "gem" },
      ]
    : [
        { label: "10 Grams", price: rateSilver10g, sublabel: "Benchmark", iconKey: "coins" },
        { label: "100 Grams", price: rateSilver100g, sublabel: "Bar Unit", iconKey: "cube" },
        { label: "1 Kilogram", price: rateSilver1kg, sublabel: "Bullion", iconKey: "bar" },
        { label: "GST Rate", price: undefined, sublabel: "3% on Total", iconKey: "ring" },
        { label: "Jewellery", price: undefined, sublabel: "Pt950 Standard", iconKey: "gem" },
      ];

  const liveChartPriceForUnit = isGold
    ? normalizedPrice(latestPrice.prices, metalConfig.defaultUnit, metalConfig.defaultPurity)
    : normalizedPrice(latestPrice.prices, metalConfig.defaultUnit);

  const canonicalPath = `/${metal}/${city.slug || citySlug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}${canonicalPath}#webpage`,
        url: `${SITE_URL}${canonicalPath}`,
        name: `${metalConfig.displayName} Rate Today in ${city.name}`,
        description: `Current ${metalConfig.displayName.toLowerCase()} rates in ${city.name}, recent history, and city comparisons.`,
        dateModified: latestPrice.date,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: metalConfig.displayName, item: `${SITE_URL}/${metal}` },
          { "@type": "ListItem", position: 3, name: city.name, item: `${SITE_URL}${canonicalPath}` },
        ],
      },
    ],
  };

  const heroSubtitle = isGold
    ? `Real-time gold spot prices in ${city.name} with historical trends, purity and weight options.`
    : metal === "silver"
    ? `Real-time silver spot prices in ${city.name} with historical trends, weight options and GST calculator.`
    : `Real-time platinum spot prices in ${city.name} with historical trends and GST calculator.`;

  return (
    <div className="min-h-screen bg-canvas py-2 sm:py-3 pb-20 overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <div className="w-full max-w-[1740px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
        {/* Above-the-fold locked frame: fits Hero + Cards + Hubs + Chart on every laptop */}
        <div className="space-y-1.5 sm:space-y-3 lg:space-y-2.5 lg:h-[calc(100svh-132px)] lg:min-h-[540px] lg:max-h-[760px] lg:flex lg:flex-col">
          <div className="lg:shrink-0">
            <MetalHeroSection
              metal={metal}
              city={city}
              popularCities={popularCities}
              updatedAt={latestPrice.date}
              heroTitle={`${metalConfig.displayName} Rate in ${city.name} Today`}
              heroSubtitle={heroSubtitle}
              featuredLabel={
                isGold
                  ? "24K Gold (10 Grams)"
                  : metal === "silver"
                  ? "Silver 999 (1 Kilogram)"
                  : "Platinum Spot (1 Gram)"
              }
              featuredBadge={isGold ? "99.9% Purity" : metal === "silver" ? "999 Fine" : "Spot Rate"}
              featuredPrice={featuredPrice}
              featuredChangeValue={featuredChangeValue}
              featuredChangePct={featuredChangePct}
              otherRatesTitle={`Other ${metalConfig.displayName} Rates in ${city.name}`}
              otherRates={otherRates}
            />
          </div>

          {/* 1. Historical Price Trend + Price Summary */}
          {metalConfig.historyEnabled && (
            <section className="lg:flex-1 lg:min-h-0">
              <Suspense fallback={<div className="skeleton h-64 lg:h-full rounded-2xl" aria-label="Loading historical prices" />}>
                <MetalHistorySection
                  metal={metal}
                  cityId={city.id}
                  citySlug={city.slug || citySlug}
                  cityName={city.name}
                  livePriceForUnit={liveChartPriceForUnit}
                />
              </Suspense>
            </section>
          )}
        </div>

        <div className="space-y-8 sm:space-y-10 mt-6 sm:mt-8">

          {/* 2. Benchmark Rates Matrix & Purchase Calculator */}
          <section id="rate-matrix" className="scroll-mt-28">
            <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-line/80">
              <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#FFEBA3] via-[#E8B931] to-[#C88D11] shadow-xs shadow-amber-400/30 shrink-0" />
              <div>
                <h2 className="text-base sm:text-lg font-black text-ink tracking-tight">
                  Benchmark Rates Matrix &amp; Purchase Calculator
                </h2>
                <p className="text-xs text-muted">
                  Compare rates across purities (24K, 22K, 18K) and calculate accurate buying costs with GST and making charges
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
              <MetalPriceTable data={latestPrice} />
              <SmartMetalCalculator
                metal={metal}
                cityName={city.name}
                prices={{
                  "24K": rate1g_24K,
                  "22K": normalizedPrice(latestPrice.prices, "1g", "22K"),
                  "18K": normalizedPrice(latestPrice.prices, "1g", "18K"),
                  perGram: rateSilver1g,
                }}
              />
            </div>
          </section>

          {/* 3. Major Indian Cities Rate Comparison */}
          <section>
            <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-line/80">
              <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#FFEBA3] via-[#E8B931] to-[#C88D11] shadow-xs shadow-amber-400/30 shrink-0" />
              <div>
                <h2 className="text-base sm:text-lg font-black text-ink tracking-tight">
                  {metalConfig.displayName} Rates Across Major Indian Cities
                </h2>
                <p className="text-xs text-muted">
                  Compare live 10-gram benchmark prices across major business hubs in India
                </p>
              </div>
            </div>
            <Suspense fallback={<div className="skeleton h-64 rounded-xl" aria-label="Loading city comparison" />}>
              <CityRatesSection cities={popularCities} metal={metal} citySlug={city.slug || citySlug} />
            </Suspense>
          </section>

          {/* 4. Last 10 Days Historical Trend */}
          <section>
            <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-line/80">
              <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#FFEBA3] via-[#E8B931] to-[#C88D11] shadow-xs shadow-amber-400/30 shrink-0" />
              <div>
                <h2 className="text-base sm:text-lg font-black text-ink tracking-tight">
                  10-Day Historical Trend &amp; Daily Movements
                </h2>
                <p className="text-xs text-muted">
                  Day-by-day spot rate movements, price revisions, and percentage swings in {city.name}
                </p>
              </div>
            </div>
            <Suspense fallback={<div className="skeleton h-72 rounded-xl" aria-label="Loading recent prices" />}>
              <MetalLast10DaysSection metal={metal} cityId={city.id} citySlug={city.slug || citySlug} />
            </Suspense>
          </section>

          {/* 5. Investor Guide, BIS Standards & FAQs */}
          <section>
            <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-line/80">
              <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#FFEBA3] via-[#E8B931] to-[#C88D11] shadow-xs shadow-amber-400/30 shrink-0" />
              <div>
                <h2 className="text-base sm:text-lg font-black text-ink tracking-tight">
                  Investor Guide, BIS Hallmarking (HUID) &amp; FAQs
                </h2>
                <p className="text-xs text-muted">
                  Essential verification standards, purity markings, macroeconomic drivers, and common queries
                </p>
              </div>
            </div>
            <MetalInvestorGuide
              metal={metal}
              cityName={city.name}
              liveRates={{
                gold24K10g: rate10g_24K,
                gold22K10g: rate10g_22K,
                gold18K10g: rate10g_18K,
                perGram: rateSilver1g,
                per10g: rateSilver10g,
                per1kg: rateSilver1kg,
              }}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
