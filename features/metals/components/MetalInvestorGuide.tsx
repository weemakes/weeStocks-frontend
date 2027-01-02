import { BookOpen, TrendingUp, HelpCircle, Award, Scale, CheckCircle2 } from "lucide-react";
import type { Metal } from "../types";
import { formatPrice } from "../utils";
import JsonLd from '@/components/seo/JsonLd';
import { getFaqSchema } from '@/components/seo/siteSchemas';
import Link from 'next/link';

export interface MetalGuideLiveRates {
  gold24K10g?: number;
  gold22K10g?: number;
  gold18K10g?: number;
  perGram?: number;
  per10g?: number;
  per1kg?: number;
}

interface MetalInvestorGuideProps {
  metal: Metal;
  cityName: string;
  isNational?: boolean;
  liveRates?: MetalGuideLiveRates;
}

export function MetalInvestorGuide({
  metal,
  cityName,
  isNational = false,
  liveRates,
}: MetalInvestorGuideProps) {
  const isGold = metal === "gold";
  const isSilver = metal === "silver";
  const place = isNational ? "India" : cityName;
  const metalTitle = isGold ? "Gold" : isSilver ? "Silver" : "Platinum";
  const metalName = metalTitle.toLowerCase();

  const liveAnswer = isGold
    ? liveRates?.gold24K10g
      ? `Today's gold price in ${place} is ${formatPrice(liveRates.gold24K10g)} per 10 grams for 24K (pure gold)${
          liveRates.gold22K10g
            ? `, ${formatPrice(liveRates.gold22K10g)} per 10 grams for 22K (BIS 916 jewellery grade)`
            : ""
        }${
          liveRates.gold18K10g
            ? `, and ${formatPrice(liveRates.gold18K10g)} per 10 grams for 18K`
            : ""
        }. These are live benchmark reference rates excluding 3% GST and jeweller making charges.`
      : `The price cards and rate matrix above show today's live 24K, 22K, and 18K gold benchmark rates in ${place}. Displayed rates exclude 3% GST and making charges.`
    : isSilver
    ? liveRates?.per1kg || liveRates?.perGram
      ? `Today's silver rate in ${place} is ${
          liveRates.perGram ? `${formatPrice(liveRates.perGram)} per gram` : ""
        }${liveRates.perGram && liveRates.per10g ? `, ${formatPrice(liveRates.per10g)} per 10 grams` : ""}${
          liveRates.per1kg ? `, and ${formatPrice(liveRates.per1kg)} per 1 kg` : ""
        }. This is a live spot benchmark excluding 3% GST and making charges.`
      : `The price cards and rate matrix above show today's live silver rates in ${place} per gram, 10 grams, and 1 kg.`
    : liveRates?.perGram || liveRates?.per10g
    ? `Today's platinum price in ${place} is ${
        liveRates.perGram ? `${formatPrice(liveRates.perGram)} per gram` : ""
      }${liveRates.per10g ? ` (${formatPrice(liveRates.per10g)} per 10 grams)` : ""}. Retail Pt950 jewellery quotes will also include making charges and 3% GST.`
    : `The price cards and rate matrix above show today's live platinum benchmark rates in ${place} per gram and 10 grams.`;

  const faqs = isGold
    ? [
        {
          q: `What is today's gold rate in ${place}?`,
          a: liveAnswer,
        },
        {
          q: `Why does gold price differ between ${place} and other cities in India?`,
          a: "While the base bullion rate tracks international spot prices (XAU/USD) and the USD/INR exchange rate, retail prices vary across Indian cities like Mumbai, Delhi, Chennai, Bangalore, and Hyderabad due to transportation costs, logistics, local bullion association premiums, and regional demand.",
        },
        {
          q: `What is the difference between 24K, 22K, and 18K gold?`,
          a: "24 Karat (99.9% pure) is investment-grade bullion used for coins and bars. 22 Karat (91.6% pure, BIS 916) contains strengthening alloys ideal for traditional Indian jewellery. 18 Karat (75.0% pure) is commonly used in diamond-studded and daily-wear designer pieces.",
        },
        {
          q: `How is gold price determined in India?`,
          a: "Gold prices in India are primarily determined by international spot prices (XAU/USD), the USD/INR exchange rate, customs/import duty, and domestic demand (weddings & festivals). The benchmark rate excludes 3% GST and making charges added by the jeweller.",
        },
        {
          q: "Is 3% GST included in the displayed gold rate?",
          a: "No. Headline rates represent only the pure metal benchmark value. A flat 3% GST is applied at checkout on the final invoice (metal value plus making charges). Use the WeeStox Gold Price Calculator above to estimate your exact buying cost.",
        },
        {
          q: "How can I verify gold purity with BIS Hallmarking & HUID?",
          a: "Every hallmarked gold article in India must carry three laser-stamped marks: the BIS triangular logo, the purity grade (e.g., 22K916), and a unique 6-digit alphanumeric HUID code that can be verified on the official BIS Care app.",
        },
        {
          q: "Is it a good time to buy gold in India?",
          a: "The right time depends on your goal and horizon. Use WeeStox's 1D–1Y historical trend chart and 10-day high/low/average summary above to compare today's spot rate against recent levels, and consider staggered buying or Gold ETFs for long-term allocation.",
        },
        {
          q: "What is the Islamic Zakat Nisab for gold and silver?",
          a: "Classical Islamic jurisprudence sets the Nisab at 85 grams (approx. 7.5 tolas) of 24K gold or 595 grams (52.5 tolas) of silver. If qualifying wealth stays at or above Nisab for one lunar year (hawl), 2.5% Zakat is payable.",
        },
      ]
    : isSilver
    ? [
        {
          q: `What is today's silver rate in ${place}?`,
          a: liveAnswer,
        },
        {
          q: `How is silver price determined in India?`,
          a: "Domestic silver prices track international LBMA spot prices, the USD/INR exchange rate, import duties, and heavy industrial demand from electronics, solar panels, and EV manufacturing.",
        },
        {
          q: "Does the silver rate vary across cities in India?",
          a: "Yes. Even though national bullion benchmarks set the baseline, local retail rates vary slightly across cities due to transport costs, dealer premiums, and regional demand.",
        },
        {
          q: "What is the GST rate on silver in India?",
          a: "Physical silver bars, coins, utensils, and jewellery attract a standard 3% GST on top of the metal value and any making charges. Headline rates shown above exclude GST and making charges.",
        },
        {
          q: "What is the difference between 999 Fine Silver and 925 Sterling Silver?",
          a: "999 Fine Silver (99.9% pure) is used for investment coins and bars. 925 Sterling Silver (92.5% silver + 7.5% copper) offers higher durability for jewellery, utensils, and tableware.",
        },
        {
          q: "Is it a good time to buy silver compared to gold?",
          a: "Silver offers a lower entry price than gold and benefits from both safe-haven and industrial demand. Compare recent swings using the 10-day average and 1-year chart above; long-term investors often weigh physical bullion against Silver ETFs to save on making charges.",
        },
        {
          q: "What is the Zakat Nisab threshold for silver?",
          a: "The silver Nisab is 595 grams (approx. 52.5 tolas). Because silver has a lower per-gram rate than gold, many scholars recommend checking the silver Nisab value on the WeeStox Zakat Calculator.",
        },
      ]
    : [
        {
          q: `What is today's platinum price in ${place}?`,
          a: liveAnswer,
        },
        {
          q: "How is platinum priced in India?",
          a: "Platinum prices depend on international spot markets, the USD/INR exchange rate, import costs, local availability, and product purity. Most retail platinum jewellery in India is crafted in Pt950 (95% pure).",
        },
        {
          q: "Why is platinum sometimes priced lower than gold in India?",
          a: "Although platinum is rarer in nature than gold, gold carries massive cultural, wedding, and safe-haven investment demand in India that pushes up its local price. Platinum demand is driven more heavily by automotive and industrial cycles.",
        },
        {
          q: "What are the making charges and GST on platinum jewellery?",
          a: "Because platinum is denser and requires a higher melting point, making charges typically range from 3% to 15% (or higher for designer pieces). A flat 3% GST applies on the total value of base metal plus making charges.",
        },
        {
          q: "Does platinum tarnish or lose its shine over time?",
          a: "No. Platinum is a naturally white metal that does not tarnish, corrode, or fade. Unlike white gold—which needs periodic rhodium re-plating—platinum keeps its natural white finish permanently.",
        },
      ];

  const whyTrackItems = isGold
    ? [
        { title: "Live 24K, 22K & 18K Rates", desc: `Track real-time gold prices in ${place} across every purity and weight.` },
        { title: "1D–1Y Historical Charts", desc: "Analyze multi-timeframe trends instead of only looking at a single-day price." },
        { title: "Making Charges & 3% GST Calculator", desc: "Estimate your exact jewellery invoice before stepping into a showroom." },
        { title: "Built-in Zakat Nisab Check", desc: "Instantly see how today's live spot rate compares to the 85g gold Nisab." },
        { title: "City-Wise Comparison", desc: "Compare live 10g rates across Mumbai, Delhi, Chennai, Bangalore & more." },
        { title: "Multiple Weight Units", desc: "View spot rates per 1g, 8g (sovereign/pavan), 10g (tola), and 100g bar." },
      ]
    : isSilver
    ? [
        { title: "Live 1g, 10g, 100g & 1kg Rates", desc: `Check accurate silver spot benchmarks in ${place} across retail and bulk units.` },
        { title: "1D–1Y Historical Charts", desc: "Spot trend reversals and seasonal movements with interactive charts." },
        { title: "3% GST & Making Cost Calculator", desc: "Estimate final buying costs for coins, bars, utensils, or jewellery." },
        { title: "Live Zakat Nisab (595g)", desc: "Track the daily INR value of the silver Zakat threshold automatically." },
        { title: "City-Wise Comparison", desc: "Compare silver prices across major Indian bullion hubs side by side." },
        { title: "10-Day High / Low / Average", desc: "Quickly benchmark today's price against the past 10 trading days." },
      ]
    : [
        { title: "Live Per-Gram & 10g Spot Rates", desc: `Follow updated platinum benchmark rates in ${place} with daily change.` },
        { title: "Historical Trend Charts", desc: "Review multi-timeframe platinum movements before making a purchase." },
        { title: "Pt950 GST & Making Calculator", desc: "Model making charges (3%–15%+) and 3% GST for an accurate estimate." },
        { title: "City-Wise Comparison", desc: "Compare platinum rates across top Indian hubs in one clean table." },
        { title: "10-Day Summary Stats", desc: "See recent highs, lows, averages, and net percentage swings at a glance." },
      ];

  const howToSteps = isGold
    ? [
        "Check today's live 24K/22K/18K benchmark rate on WeeStox before visiting a jeweller.",
        "Confirm the purity stamp (BIS 916 for 22K, 999 for 24K) and verify the 6-digit HUID on the BIS Care app.",
        "Use the Purchase Calculator above to factor in making charges and mandatory 3% GST.",
        "Review the 10-day high/low/average and 1-year chart to spot whether prices are near a peak or dip.",
        "Compare nearby cities in the comparison table if you are planning a high-value or wedding purchase.",
      ]
    : [
        `Check today's live ${metalName} benchmark rate in ${place} on WeeStox before buying.`,
        isSilver
          ? "Verify fineness (999 for investment bars/coins, 925 for sterling jewellery or utensils)."
          : "Ask for a Pt950 purity certificate and an itemised invoice before purchase.",
        "Use the Purchase Calculator above to add expected making charges and 3% GST.",
        "Compare today's rate against the 10-day average and historical chart to time your entry.",
      ];
  return (
    <div className="space-y-8">
      <JsonLd data={getFaqSchema(faqs.map((f) => ({ question: f.q, answer: f.a })))} />
      {/* 1. Investor Guidance & Market Drivers (3-Column Grid directly on page canvas) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {/* Card 1: Purity & Hallmarking */}
        <div className="bg-panel/40 border border-line/70 p-4 rounded-xl space-y-2.5">
          <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-bold">
            <Award className="w-4 h-4" />
            <span>{isGold ? "Gold Purity & HUID" : isSilver ? "Silver Fineness" : "Platinum Fineness"}</span>
          </div>
          {isGold ? (
            <>
              <p className="text-muted leading-relaxed">
                Verify the stated purity and HUID on hallmarked gold jewellery before buying.
              </p>
              <ul className="space-y-1.5 text-body">
                <li>• <strong className="text-ink">24K999</strong>: 99.9% pure bullion</li>
                <li>• <strong className="text-ink">22K916</strong>: 91.6% jewellery grade</li>
                <li>• <strong className="text-ink">18K750</strong>: 75.0% gold</li>
              </ul>
            </>
          ) : isSilver ? (
            <p className="text-muted leading-relaxed">
              Compare silver products by weight and fineness. Fine silver is commonly marked 999, while sterling silver is commonly marked 925.
            </p>
          ) : (
            <p className="text-muted leading-relaxed">
              Compare platinum products using the seller&apos;s stated fineness and net weight. Request a purity certificate and itemised invoice before purchase.
            </p>
          )}
        </div>

        {/* Card 2: Market Catalysts */}
        <div className="bg-panel/40 border border-line/70 p-4 rounded-xl space-y-2.5">
          <div className="flex items-center gap-2 text-[#B68214] dark:text-[#FCD34D] font-bold">
            <TrendingUp className="w-4 h-4" />
            <span>Key Macro Price Drivers</span>
          </div>
          <p className="text-muted leading-relaxed">
            Domestic metal rates in India are directly influenced by four core financial factors:
          </p>
          <ul className="space-y-1.5 text-body">
            <li>• <strong className="text-ink">US Fed Rates</strong> &amp; Dollar Index</li>
            <li>• <strong className="text-ink">USD / INR Exchange Rate</strong> depreciation</li>
            <li>• <strong className="text-ink">Customs Duty (6%)</strong> &amp; 3% GST</li>
            <li>• <strong className="text-ink">MCX Futures &amp; Festive Demand</strong></li>
          </ul>
        </div>

        {/* Card 3: Investment Vehicles */}
        <div className="bg-panel/40 border border-line/70 p-4 rounded-xl space-y-2.5">
          <div className="flex items-center gap-2 text-positive font-bold">
            <Scale className="w-4 h-4" />
            <span>Investment Options</span>
          </div>
          <p className="text-muted leading-relaxed">
            Choose the right vehicle according to your financial timeline:
          </p>
          <ul className="space-y-1.5 text-body">
            <li>• <strong className="text-ink">Physical Bullion</strong>: Dealer premium &amp; storage</li>
            <li>• <strong className="text-ink">Exchange-traded ETFs</strong>: High liquidity &amp; no making</li>
            <li>• <strong className="text-ink">Jewellery</strong>: Purity, making &amp; deductions</li>
            <li>• <strong className="text-ink">Digital Gold</strong>: 24/7 fractional buying</li>
          </ul>
        </div>
      </div>

      {/* 2. Rich Editorial SEO Overview (Live Price + Why WeeStox + Smart Buying Steps) */}
      <div className="bg-panel/35 border border-line/70 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-accent font-bold text-xs uppercase tracking-wider">
            <BookOpen className="w-4 h-4" />
            <span>{metalTitle} Market Overview</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-ink">
            What is Today&apos;s {metalTitle} Rate in {place}?
          </h3>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            {liveAnswer}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3 border-t border-line/60">
          <div className="space-y-2.5">
            <h4 className="text-xs sm:text-sm font-bold text-ink">
              Why Track {metalTitle} Prices on WeeStox?
            </h4>
            <ul className="space-y-2">
              {whyTrackItems.map((item) => (
                <li key={item.title} className="flex items-start gap-2 text-xs text-muted leading-relaxed">
                  <CheckCircle2 className="w-3.5 h-3.5 text-positive shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-ink">{item.title}:</strong> {item.desc}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs sm:text-sm font-bold text-ink">
              How to Use This Data for Smart {metalTitle} Buying
            </h4>
            <ol className="space-y-2 list-decimal list-inside text-xs text-muted leading-relaxed">
              {howToSteps.map((step, i) => (
                <li key={i} className="pl-0.5">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* 3. Frequently Asked Questions (FAQ) */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-2 mb-3">
          <HelpCircle className="w-4 h-4 text-[#B68214] dark:text-[#FCD34D]" />
          <h3 className="text-sm font-bold text-ink">
            Frequently Asked Questions — {isGold ? "Gold" : isSilver ? "Silver" : "Platinum"} in {place}
          </h3>
        </div>

        <div className="space-y-2.5">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-panel/40 border border-line/60 rounded-xl p-4 transition-colors hover:border-line"
            >
              <h4 className="text-xs font-bold text-ink mb-1.5 flex items-start gap-2">
                <span className="text-[#B68214] dark:text-[#FCD34D] font-black">Q.</span>
                <span>{faq.q}</span>
              </h4>
              <p className="text-xs text-muted leading-relaxed pl-4">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
        <Link href="/zakat" className="mt-4 inline-block text-sm font-semibold text-accent hover:underline">Zakat calculator and Nisab FAQs →</Link>
      </div>
    </div>
  );
}
