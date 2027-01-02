import type { FaqItem } from '@/components/seo/PageFaq';

export const STOCK_FAQS: FaqItem[] = [
  { question: 'Where can I find the complete NSE & BSE Halal stock list for India?', answer: 'WeeStox monitors and screens all active NSE and BSE equities against AAOIFI Standard 21. Use our Stock Screener with the "Compliant" Shariah filter to explore the full list of Shariah-compliant Indian stocks with live prices, debt ratios, and dividend purification rates.' },
  { question: 'How is a stock screened to determine if it is Halal or Haram?', answer: 'A stock is screened in two stages: (1) Core business activity screening to exclude non-permissible sectors like interest-based banking, alcohol, gambling, and conventional insurance; and (2) Financial ratio screening to ensure total debt-to-market cap is below 33%, interest-bearing cash/securities are below 33%, and impure non-operating revenue does not exceed 5%.' },
  { question: 'What is dividend purification and how do I calculate it?', answer: 'Dividend purification is the process of donating the small portion of a company’s earnings derived from non-operating interest or non-permissible sources to charity without religious reward (Sadaqah). WeeStox calculates the exact purification percentage for each dividend-paying halal stock.' },
  { question: 'Can I screen international stocks from Saudi Arabia, UAE, and Japan on WeeStox?', answer: 'Yes. WeeStox provides multi-market screening for Saudi Arabia (Tadawul), UAE (ADX and DFM), Japan (Tokyo Stock Exchange), and India, applying institutional Shariah compliance benchmarks tailored to each market currency.' },
  { question: 'What do P/E ratio, Market Cap, and Debt-to-Equity mean for an investor?', answer: 'P/E (Price-to-Earnings) compares the current share price with EPS to evaluate valuation. Market capitalization represents the total equity value. Debt-to-Equity assesses financial leverage. These fundamental metrics should be analyzed together with sector averages before making investment decisions.' },
];

export const IPO_FAQS: FaqItem[] = [
  { question: 'Which IPOs are open today in India?', answer: 'Select Open to see IPOs accepting bids. Choose Upcoming for the next opening dates. Use Mainboard or SME to narrow the list and check the closing date before applying.' },
  { question: 'What is IPO GMP today and how is it calculated?', answer: 'Grey market premium (GMP) is an unofficial quote per share before listing. Divide the premium by the upper issue price and multiply by 100 to get the percentage. At ₹200 with a ₹30 premium, the GMP is 15% and the estimated listing price is ₹230.' },
  { question: 'Does a high GMP guarantee listing gains?', answer: 'No. GMP can change before listing, and the stock can open below the issue price. The exchange determines the opening price through the listing process.' },
  { question: 'How do I check IPO allotment status online?', answer: 'Open the IPO page and follow the registrar link once allotment is announced. Select the company and enter the identifier requested by the registrar, such as your PAN, application number or demat account details.' },
  { question: 'When will my IPO money be unblocked if I get no allotment?', answer: 'With ASBA or a UPI mandate, the bank blocks the application amount in your account. After allotment, it debits only the cost of shares allocated and releases the balance. Check the refund date on the IPO schedule and contact your bank if the block remains.' },
  { question: 'How much money do I need to apply for an IPO?', answer: 'Multiply the upper price by the shares per lot and the minimum number of lots. For example, 75 shares at ₹200 cost ₹15,000 for one lot. Check the offer document for the minimum in your category.' },
  { question: 'What is the difference between a Mainboard and an SME IPO?', answer: 'SME IPOs list on dedicated platforms such as NSE Emerge or BSE SME. Under the revised SME bidding rules, individual investors apply for two lots worth more than ₹2 lakh. Mainboard retail bids are capped at ₹2 lakh. Check each offer for its lot size and eligibility.' },
  { question: 'What does 10× IPO subscription mean?', answer: 'Bids cover ten times the shares offered. Check the category separately for qualified institutional buyers (QIB), non-institutional investors (NII) and retail investors where applicable. The multiple alone cannot tell you your allotment probability.' },
  { question: 'How can I check whether an IPO is halal?', answer: 'Use the Halal filter and open the Shariah screening card to review the business activity, financial ratios and screening notes. If screening is pending, the company has no confirmed verdict on WeeStox.' },
];

export const ZAKAT_FAQS: FaqItem[] = [
  { question: 'What is Zakat, and who is obligated to pay it in Islam?', answer: 'Zakat is a mandatory pillar of Islam requiring every adult Muslim who owns wealth above the Nisab threshold continuously for one lunar year (Hawl) to give 2.5% of their eligible net liquid and trade assets to specified beneficiaries (the poor and needy).' },
  { question: 'How do I calculate Zakat on my stock portfolio and equity investments?', answer: 'The calculation depends on your investment intent: (1) Active Trading Shares: If you buy and sell shares for short-term capital gains, calculate 2.5% on the full current market value of your portfolio. (2) Long-Term Investment: If you hold shares for long-term dividends, Zakat applies only to the underlying company’s net zakatable assets (cash + inventory + receivables minus short-term debts), typically estimated at 25% to 30% of market value, or 2.5% on the full value as a conservative measure.' },
  { question: 'What is the Nisab threshold for Gold and Silver in India today?', answer: 'The classical Nisab threshold is 85 grams of pure (24K) Gold or 595 grams of pure Silver. Because silver has a lower monetary threshold, classical scholars recommend using the silver Nisab for cash, bank deposits, and shares to maximize benefit for the poor. You can check today’s exact live bullion rates on our Precious Metals page.' },
  { question: 'Do I have to pay Zakat on 22K and 24K gold jewellery?', answer: 'Yes, according to the majority of contemporary scholars, gold jewellery held as savings, wealth accumulation, or exceeding standard customary personal use is subject to 2.5% Zakat. Convert the weight of 22K gold into pure 24K gold equivalent (Weight × 22 ÷ 24) and apply the current 24K bullion rate per gram to calculate the payable amount.' },
  { question: 'Can I deduct home loans, car loans, or personal debts from Zakat?', answer: 'Only immediate short-term liabilities (debts currently due or living expenses for the current month) can be deducted from your zakatable assets. Long-term loans (like a 20-year mortgage or future car loan installments) are not deducted in their entirety; only the upcoming installment due immediately is deductible.' },
  { question: 'Is dividend purification the same as Zakat?', answer: 'No. Dividend purification removes impermissible interest fractions from company earnings and must be given away to charity without religious reward (Sadaqah). Zakat is an obligatory 2.5% act of worship calculated on your lawful net surplus wealth.' },
];

export const ABOUT_FAQS: FaqItem[] = [
  { question: 'What is WeeStox used for?', answer: 'WeeStox is a specialized financial intelligence platform offering automated AAOIFI Shariah stock screening, live IPO Grey Market Premium (GMP) tracking, subscription updates, city-wise precious metal rates, and verified Zakat calculators.' },
  { question: 'Does WeeStox provide investment advice or stock recommendations?', answer: 'No. WeeStox provides factual research, screening calculations, and public market data. All content is for educational and research purposes only and does not constitute SEBI-registered investment advice or a solicitation to buy or sell securities.' },
  { question: 'How frequently is stock, IPO, and metal data updated on WeeStox?', answer: 'Stock prices and financial ratios update dynamically throughout market trading hours. IPO GMP quotes and subscription figures are updated in real-time via live data streams. Gold, silver, and platinum bullion rates update every morning based on spot market prices across Indian cities.' },
];

export function companyFaqs(name: string, symbol: string, country = 'India', isHalal?: boolean): FaqItem[] {
  return [
    {
      question: `Is ${name} (${symbol}) stock halal or haram to buy?`,
      answer: `${name} (${symbol}) is audited on WeeStox against AAOIFI Shariah Standard 21. ${
        isHalal === true
          ? `${name} is currently classified as Shariah Compliant (Halal), passing both core business activity screening and financial debt/liquidity thresholds.`
          : isHalal === false
          ? `${name} is currently flagged as Non-Compliant due to non-permissible business revenue or debt-to-market-cap exceeding the 33% threshold.`
          : `Check the live Shariah screening audit card above to review ${name}'s core business permissibility, interest debt ratio (≤33%), interest investments (≤33%), and non-halal revenue share (≤5%).`
      }`,
    },
    {
      question: `What is ${name}'s debt-to-market-cap ratio and financial health?`,
      answer: `WeeStox monitors ${name}'s total debt relative to its market capitalization, enterprise value, and interest coverage. A debt-to-market-cap ratio under 33% is required for Islamic compliance and signals a conservative balance sheet protected against rising interest rate cycles.`,
    },
    {
      question: `Does ${name} require dividend purification, and how is it calculated?`,
      answer: `If ${name} generates a small fraction of non-operating income from bank interest or conventional deposits (under 5%), a corresponding percentage of any received dividend must be purified and donated to charity without reward. Check the purification rate in the financial breakdown above.`,
    },
    {
      question: `Where can I check ${name} (${symbol}) latest share price and financial statements?`,
      answer: `This report includes ${name}'s live price chart, historical returns, quarterly and annual balance sheets, P&L statements, cash flows, and promoter shareholding patterns for institutional research.`,
    },
  ];
}

export interface IpoFaqSourceData {
  company_name: string;
  slug: string;
  price_band_lower?: number | null;
  price_band_upper?: number | null;
  lot_size?: number | null;
  min_investment?: number | null;
  listing_date?: string | null;
  open_date?: string | null;
  close_date?: string | null;
  allotment_date?: string | null;
  gmp_value?: number | null;
  gmp_percentage?: number | null;
  registrar_name?: string | null;
  registrar_website?: string | null;
  is_halal?: boolean | null;
  halal_status?: string | null;
  subscription_times?: number | null;
}

export function ipoCompanyFaqs(data: IpoFaqSourceData): FaqItem[] {
  const name = data.company_name;
  const isHalal = data.is_halal === true || data.halal_status?.toLowerCase() === 'halal';
  const gmpVal = data.gmp_value != null ? `₹${data.gmp_value}` : null;
  const gmpPct = data.gmp_percentage != null ? `${Number(data.gmp_percentage).toFixed(1)}%` : null;
  const upperPrice = data.price_band_upper || data.price_band_lower;
  const lotSize = data.lot_size;
  const minInv = data.min_investment;
  const date = (value: string) => {
    const parsed = new Date(value);
    return Number.isFinite(parsed.getTime()) ? parsed.toLocaleDateString('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }) : value;
  };

  const faqs: FaqItem[] = [
    {
      question: `Is ${name} IPO halal or Shariah compliant?`,
      answer: isHalal ? `WeeStox screens ${name} as halal. See the screening card for the business activity and financial ratios.`
        : data.halal_status === 'not_halal' ? 'WeeStox classifies this IPO as non-halal.'
        : data.halal_status === 'doubtful' ? 'The screening result is doubtful. Review the reasons in the screening card.'
        : 'A screening verdict is unavailable.',
    },
    {
      question: `What is ${name} IPO GMP today and expected listing gain?`,
      answer: gmpVal
        ? `The latest Grey Market Premium (GMP) for ${name} IPO is ${gmpVal}${gmpPct ? ` (${gmpPct})` : ''}. ${
            upperPrice
              ? `At the upper price band of ₹${upperPrice}, the estimated listing price is approximately ₹${upperPrice + (data.gmp_value || 0)}.`
              : ''
          } Grey market premiums reflect dealer sentiment and are subject to market volatility prior to exchange listing.`
        : 'No GMP quote is available for this IPO.',
    },
    {
      question: `How do I check ${name} IPO allotment status online?`,
      answer: `After allotment, use the official registrar portal${data.registrar_name ? ` for ${data.registrar_name}` : ''}. Select the IPO and enter the requested PAN, application number or demat details.`,
    },
    {
      question: `What is the issue price band, lot size, and minimum investment for ${name} IPO?`,
      answer: `${name} IPO issue price is ${
        data.price_band_lower && data.price_band_upper
          ? `₹${data.price_band_lower} to ₹${data.price_band_upper} per share`
          : upperPrice ? `₹${upperPrice} per share` : 'stated in RHP prospectus'
      }. The lot size is ${lotSize ? `${lotSize} shares` : 'unavailable'}${
        minInv ? `, requiring a minimum application amount of ₹${minInv.toLocaleString('en-IN')}` : ''
      }.`,
    },
  ];

  if (data.open_date && data.close_date) {
    faqs.push({
      question: `When does ${name} IPO open and close?`,
      answer: `The bidding window runs from ${date(data.open_date)} to ${date(data.close_date)}.`,
    });
  }
  if (data.allotment_date) {
    faqs.push({
      question: `What is the allotment date for ${name} IPO?`,
      answer: `The scheduled allotment date is ${date(data.allotment_date)}. Check the registrar for the final result.`,
    });
  }

  if (data.subscription_times != null && data.subscription_times > 0) {
    faqs.push({
      question: `What is the total subscription demand for ${name} IPO?`,
      answer: `${name} IPO has received total bids of ${Number(data.subscription_times).toFixed(2)}x overall. See the subscription card for category figures.`,
    });
  }

  if (data.listing_date) {
    faqs.push({
      question: `When is the ${name} IPO listing date?`,
      answer: `The tentative listing date for ${name} IPO on the stock exchange is ${date(data.listing_date)}.`,
    });
  }

  return faqs;
}

