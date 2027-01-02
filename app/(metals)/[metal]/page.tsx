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
  AllCitiesDirectory,
  type HeroRateItem,
} from "@/features/metals/components";
import { CityRatesSection } from "@/features/metals/components/CityRatesSection";
import { METAL_CONFIG, type Metal } from "@/features/metals/types";
import { normalizedPrice } from "@/features/metals/utils/prices";
import { getMetalCities } from "@/lib/seo/inventory";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://weestox.com";
const REFERENCE_CITY_SLUG = "delhi";

export const dynamic = "force-dynamic";

interface MetalLandingPageProps {
  params: Promise<{ metal: string }>;
}

export async function generateMetadata({
  params,
}: MetalLandingPageProps): Promise<Metadata> {
  const { metal } = await params;
  const metalConfig = METAL_CONFIG[metal as Metal];
  if (!metalConfig) {
    return {
      title: "Page Not Found | WeeStox",
      robots: { index: false, follow: false },
    };
  }

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  const title =
    metal === "gold"
      ? `Gold Rate Today in India (${todayLabel}) — 22K & 24K`
      : metal === "silver"
      ? `Silver Rate Today in India (${todayLabel}) — 1g & 1kg`
      : `Platinum Rate Today in India (${todayLabel}) — Live`;

  const description =
    metal === "gold"
      ? "Live gold rate today in India for 24K, 22K & 18K gold per gram & 10g. Compare city rates, historical charts, 3% GST calculator & Zakat Nisab."
      : metal === "silver"
      ? "Live silver rate today in India per gram, 10g & 1kg. Compare city prices, historical charts, 3% GST calculator & silver Zakat Nisab value."
      : "Live platinum price today in India per gram & 10g. Compare city rates, historical charts, Pt950 making charges & 3% GST calculator.";

  const canonicalPath = `/${metal}`;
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
          alt: `${metalConfig.displayName} Rate Today in India`,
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

export default async function MetalLandingPage({ params }: MetalLandingPageProps) {
  const { metal: metalParam } = await params;
  const metal = metalParam as Metal;
  const metalConfig = METAL_CONFIG[metal];

  if (!metalConfig) {
    notFound();
  }

  const [refCity, popularCities, allCitiesRaw] = await Promise.all([
    getCityBySlug(REFERENCE_CITY_SLUG),
    getPopularCities(),
    getMetalCities().catch(() => []),
  ]);

  const activeCity = refCity || popularCities[0];
  if (!activeCity) {
    notFound();
  }

  const [latestPrice, last10Days] = await Promise.all([
    getLatestMetalPrice(activeCity.id, metal),
    getMetalLast10Days(activeCity.id, metal).catch(() => null),
  ]);

  const isGold = metal === "gold";
  const rate1g_24K = normalizedPrice(latestPrice.prices, "1g", "24K");
  const rate10g_24K = normalizedPrice(latestPrice.prices, "10g", "24K");
  const rate10g_22K = normalizedPrice(latestPrice.prices, "10g", "22K");
  const rate10g_18K = normalizedPrice(latestPrice.prices, "10g", "18K");
  const rate8g_24K = normalizedPrice(latestPrice.prices, "8g", "24K");
  const rate100g_24K = normalizedPrice(latestPrice.prices, "100g", "24K");

  const rateSingle1g = normalizedPrice(latestPrice.prices, "1g");
  const rateSingle10g = normalizedPrice(latestPrice.prices, "10g");
  const rateSingle100g = normalizedPrice(latestPrice.prices, "100g");
  const rateSingle1kg = normalizedPrice(latestPrice.prices, "1kg");

  // Compute real daily change from yesterday's close if API reports 0
  const apiChange = latestPrice.prices.find((p) => (isGold ? p.purity === "24K" && p.unit === "10g" : p.unit === (metal === "silver" ? "1kg" : "1g")))?.change?.value;
  let featuredChangeValue = typeof apiChange === "number" && apiChange !== 0 ? apiChange : undefined;
  let featuredChangePct: number | undefined;
  const featuredPrice = isGold ? rate10g_24K : metal === "silver" ? rateSingle1kg : rateSingle1g;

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
        { label: "1 Gram", price: rateSingle1g, sublabel: "999 Spot", iconKey: "bar" },
        { label: "10 Grams", price: rateSingle10g, sublabel: "Retail Unit", iconKey: "coins" },
        { label: "100 Grams", price: rateSingle100g, sublabel: "Bar Unit", iconKey: "cube" },
        { label: "Nisab (595g)", price: rateSingle1g ? rateSingle1g * 595 : undefined, sublabel: "Zakat Check", iconKey: "ring" },
        { label: "Purity", price: undefined, sublabel: "999 Fine Silver", iconKey: "gem" },
      ]
    : [
        { label: "10 Grams", price: rateSingle10g, sublabel: "Benchmark", iconKey: "coins" },
        { label: "100 Grams", price: rateSingle100g, sublabel: "Bar Unit", iconKey: "cube" },
        { label: "1 Kilogram", price: rateSingle1kg, sublabel: "Bullion", iconKey: "bar" },
        { label: "GST Rate", price: undefined, sublabel: "3% on Total", iconKey: "ring" },
        { label: "Jewellery", price: undefined, sublabel: "Pt950 Standard", iconKey: "gem" },
      ];

  const liveChartPriceForUnit = (() => {
    const u = metalConfig.defaultUnit;
    if (isGold) return normalizedPrice(latestPrice.prices, u, metalConfig.defaultPurity);
    return normalizedPrice(latestPrice.prices, u);
  })();

  const directoryCities = allCitiesRaw
    .filter((city) => city.rates.some((r) => r.metal === metal))
    .map((city) => ({ id: city.id, name: city.name, slug: city.slug }));

  const fallbackDirectoryCities =
    directoryCities.length > 0
      ? directoryCities
      : popularCities.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug || c.name.toLowerCase(),
        }));

  const canonicalPath = `/${metal}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}${canonicalPath}#webpage`,
        url: `${SITE_URL}${canonicalPath}`,
        name: `${metalConfig.displayName} Rate Today in India`,
        description: `Live ${metalConfig.displayName.toLowerCase()} prices in India, city-wise comparison across Indian hubs, historical trend charts, and purchase calculator with 3% GST.`,
        dateModified: latestPrice.date,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: `${metalConfig.displayName} Rate Today in India`,
            item: `${SITE_URL}${canonicalPath}`,
          },
        ],
      },
    ],
  };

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
              city={activeCity}
              popularCities={popularCities}
              isNational
              updatedAt={latestPrice.date}
              heroTitle={`${metalConfig.displayName} Rate Today in India`}
              heroSubtitle={`Live ${metalConfig.displayName.toLowerCase()} spot prices in India (${activeCity.name} benchmark) with historical trends, purity and weight options.`}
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
              otherRatesTitle={`Other ${metalConfig.displayName} Rates in India`}
              otherRates={otherRates}
            />
          </div>

          {/* 1. Historical Chart + Price Summary */}
          {metalConfig.historyEnabled && (
            <section className="lg:flex-1 lg:min-h-0">
              <Suspense fallback={<div className="skeleton h-64 lg:h-full rounded-2xl" aria-label="Loading historical prices" />}>
                <MetalHistorySection
                  metal={metal}
                  cityId={activeCity.id}
                  citySlug={activeCity.slug || REFERENCE_CITY_SLUG}
                  cityName="India"
                  livePriceForUnit={liveChartPriceForUnit}
                />
              </Suspense>
            </section>
          )}
        </div>

        {/* Main Sections */}
        <div className="space-y-8 sm:space-y-10 mt-6 sm:mt-8">

          {/* 2. Matrix & Calculator */}
          <section id="rate-matrix" className="scroll-mt-28">
            <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-line/80">
              <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#FFEBA3] via-[#E8B931] to-[#C88D11] shadow-xs shadow-amber-400/30 shrink-0" />
              <div>
                <h2 className="text-base sm:text-lg font-black text-ink tracking-tight">
                  Today&apos;s {metalConfig.displayName} Rate Matrix &amp; GST Calculator
                </h2>
                <p className="text-xs text-muted">
                  Compare rates by weight &amp; purity and estimate your final jewellery bill with making charges and 3% GST
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
              <MetalPriceTable data={latestPrice} />
              <SmartMetalCalculator
                metal={metal}
                cityName="India"
                prices={{
                  "24K": rate1g_24K,
                  "22K": normalizedPrice(latestPrice.prices, "1g", "22K"),
                  "18K": normalizedPrice(latestPrice.prices, "1g", "18K"),
                  perGram: rateSingle1g,
                }}
              />
            </div>
          </section>

          {/* 3. Major Cities Comparison */}
          <section>
            <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-line/80">
              <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#FFEBA3] via-[#E8B931] to-[#C88D11] shadow-xs shadow-amber-400/30 shrink-0" />
              <div>
                <h2 className="text-base sm:text-lg font-black text-ink tracking-tight">
                  {metalConfig.displayName} Rates Across Major Indian Cities Today
                </h2>
                <p className="text-xs text-muted">
                  Live 10-gram benchmark comparison across top Indian bullion hubs
                </p>
              </div>
            </div>
            <Suspense fallback={<div className="skeleton h-64 rounded-xl" aria-label="Loading city comparison" />}>
              <CityRatesSection cities={popularCities} metal={metal} citySlug="" limit={12} />
            </Suspense>
          </section>

          {/* 4. All Indian Cities Directory */}
          <section>
            <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-line/80">
              <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#FFEBA3] via-[#E8B931] to-[#C88D11] shadow-xs shadow-amber-400/30 shrink-0" />
              <div>
                <h2 className="text-base sm:text-lg font-black text-ink tracking-tight">
                  Check {metalConfig.displayName} Rate by City in India
                </h2>
                <p className="text-xs text-muted">
                  Select your city for localized {metalConfig.displayName.toLowerCase()} prices, historical charts, and purchase calculator
                </p>
              </div>
            </div>
            <AllCitiesDirectory metal={metal} cities={fallbackDirectoryCities} />
          </section>

          {/* 5. Last 10 Days Trend */}
          <section>
            <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-line/80">
              <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#FFEBA3] via-[#E8B931] to-[#C88D11] shadow-xs shadow-amber-400/30 shrink-0" />
              <div>
                <h2 className="text-base sm:text-lg font-black text-ink tracking-tight">
                  Last 10 Days {metalConfig.displayName} Rate Trend in India
                </h2>
                <p className="text-xs text-muted">
                  Day-by-day spot price changes and percentage swings over the past 10 days
                </p>
              </div>
            </div>
            <Suspense fallback={<div className="skeleton h-72 rounded-xl" aria-label="Loading recent prices" />}>
              <MetalLast10DaysSection metal={metal} cityId={activeCity.id} citySlug={activeCity.slug || REFERENCE_CITY_SLUG} />
            </Suspense>
          </section>

          {/* 6. Investor Guide & FAQs */}
          <section>
            <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-line/80">
              <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#FFEBA3] via-[#E8B931] to-[#C88D11] shadow-xs shadow-amber-400/30 shrink-0" />
              <div>
                <h2 className="text-base sm:text-lg font-black text-ink tracking-tight">
                  Investor Guide, BIS Hallmarking (HUID) &amp; FAQs
                </h2>
                <p className="text-xs text-muted">
                  Purity standards, making charges, 3% GST rules, macro price drivers, and common questions
                </p>
              </div>
            </div>
            <MetalInvestorGuide
              metal={metal}
              cityName="India"
              isNational
              liveRates={{
                gold24K10g: rate10g_24K,
                gold22K10g: rate10g_22K,
                gold18K10g: rate10g_18K,
                perGram: rateSingle1g,
                per10g: rateSingle10g,
                per1kg: rateSingle1kg,
              }}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
