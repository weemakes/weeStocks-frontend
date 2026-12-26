import { StockItem, StockListItem, ComplianceStatus } from '../types';

export function getCurrencySymbol(countryOrCurrency?: string): string {
  if (!countryOrCurrency) return '₹';
  const val = countryOrCurrency.trim().toLowerCase();
  if (val.includes('united state') || val.includes('usa') || val.includes('america') || val === 'us' || val === 'usd' || val === '$') return '$';
  if (val.includes('saudi') || val === 'sar') return '﷼';
  if (val.includes('emirates') || val.includes('uae') || val === 'aed') return 'د.إ';
  if (val.includes('japan') || val === 'jpy') return '¥';
  return '₹';
}

export function formatCurrencyAmount(amount: number | undefined | null, currencySymbol: string = '₹'): string {
  if (amount === undefined || amount === null || isNaN(amount)) return '–';
  const locale = currencySymbol === '₹' ? 'en-IN' : 'en-US';
  return `${currencySymbol}${amount.toLocaleString(locale, { maximumFractionDigits: 2 })}`;
}

export function formatSafeNumber(val: unknown, decimals = 2, fallback = '—'): string {
  if (val === undefined || val === null || val === '') return fallback;
  const num = typeof val === 'number' ? val : parseFloat(String(val));
  if (isNaN(num)) return fallback;
  return num.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function formatSafePrice(val: unknown, currencySymbol: string = '', decimals = 2, fallback = '—'): string {
  if (val === undefined || val === null || val === '') return fallback;
  const num = typeof val === 'number' ? val : parseFloat(String(val));
  if (isNaN(num)) return fallback;
  return `${currencySymbol}${num.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

export function formatSafePct(val: unknown, withPlus = true, fallback = '—'): string {
  if (val === undefined || val === null || val === '') return fallback;
  const num = typeof val === 'number' ? val : parseFloat(String(val));
  if (isNaN(num)) return fallback;
  const sign = withPlus && num > 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
}

export function formatSafeVolume(val: unknown, fallback = '—'): string {
  if (val === undefined || val === null || val === '') return fallback;
  const num = typeof val === 'number' ? val : parseFloat(String(val));
  if (isNaN(num)) return fallback;
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2)}B`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toLocaleString();
}

export function formatMarketCap(mcap: number | string | undefined | null, country?: string): string {
  if (mcap === undefined || mcap === null || mcap === '') return '–';
  const num = typeof mcap === 'number' ? mcap : parseFloat(String(mcap));
  if (isNaN(num) || num === 0) return '–';
  const sym = getCurrencySymbol(country);

  // For Indian markets, use Crores (1 Cr = 10,000,000)
  if (sym === '₹') {
    if (num >= 10000000) {
      const cr = num / 10000000;
      return `${sym}${cr >= 1000 ? (cr / 1000).toFixed(2) + 'k Cr' : cr.toFixed(1) + ' Cr'}`;
    }
    return `${sym}${(num / 100000).toFixed(1)} Lakh`;
  }

  // For International markets, use Millions / Billions / Trillions
  if (num >= 1000000000000) {
    return `${sym}${(num / 1000000000000).toFixed(2)}T`;
  }
  if (num >= 1000000000) {
    return `${sym}${(num / 1000000000).toFixed(2)}B`;
  }
  if (num >= 1000000) {
    return `${sym}${(num / 1000000).toFixed(1)}M`;
  }
  return `${sym}${num.toLocaleString('en-US')}`;
}

export function mapBackendStockToStockItem(item: StockListItem, countryCode?: string): StockItem {
  const rawStatus = item.shariah_compliance?.status?.toUpperCase() || '';
  let complianceStatus: ComplianceStatus = 'doubtful';
  if (rawStatus === 'NON_HALAL' || rawStatus === 'FAIL') {
    complianceStatus = 'non_compliant';
  } else if (rawStatus === 'DOUBTFUL' || rawStatus === 'PENDING_DATA' || rawStatus === 'REVIEW') {
    complianceStatus = 'doubtful';
  } else if (rawStatus === 'HALAL' || rawStatus === 'PASS') {
    complianceStatus = 'compliant';
  }

  const debtRatioNum = Number(item.shariah_compliance?.debt_to_market_cap ?? 0);
  const debtRatioPercent = Number((debtRatioNum * 100).toFixed(2));

  // Determine market cap category
  const mcap = item.metrics?.market_cap ? Number(item.metrics.market_cap) : 0;
  let marketCapCategory: 'Large Cap' | 'Mid Cap' | 'Small Cap' = 'Mid Cap';
  if (mcap >= 200000000000) { // >= 20,000 Cr
    marketCapCategory = 'Large Cap';
  } else if (mcap < 50000000000) { // < 5,000 Cr
    marketCapCategory = 'Small Cap';
  }

  // Calculate Halal Score 0-100
  let halalScore = 95;
  if (complianceStatus === 'compliant') {
    halalScore = Math.max(75, Math.round(100 - debtRatioPercent * 0.5));
  } else if (complianceStatus === 'doubtful') {
    halalScore = 60;
  } else {
    halalScore = 20;
  }

  const effectiveCountry = item.country || countryCode;
  const currencySym = getCurrencySymbol(item.currency || effectiveCountry);
  const rawItem = item as unknown as Record<string, unknown>;
  let latestPrice = Number(item.latest_price || rawItem.price || rawItem.current_price || rawItem.close || 0);
  if (!latestPrice && item.metrics?.pe_ratio && item.metrics?.eps) {
    const est = Number(item.metrics.pe_ratio) * Number(item.metrics.eps);
    if (est > 0) {
      latestPrice = parseFloat(est.toFixed(2));
    }
  }

  return {
    id: item.id,
    symbol: item.symbol,
    name: item.company_name,
    logo_url: item.logo_url || null,
    exchange: item.exchange,
    country: effectiveCountry,
    currency: item.currency,
    currencySymbol: currencySym,
    sector: item.sector || 'Diversified',
    industry: item.industry || item.sector || 'Equities',
    price: latestPrice,
    change: Number(item.change || 0),
    changePercent: Number(item.change_percentage || 0),
    volume: Number(item.volume || 0),
    marketCapCr: Math.round(mcap / 10000000), // in Crores
    marketCapCategory,
    halalScore,
    complianceStatus,
    statusReason:
      item.shariah_compliance?.notes?.[0] ||
      (complianceStatus === 'compliant'
        ? 'Passes AAOIFI debt & business activity guidelines'
        : 'Exceeds interest-bearing debt threshold or impermissible business revenue'),
    shariah: {
      businessActivityStatus: item.shariah_compliance?.is_sector_compliant === false ? 'fail' : 'pass',
      nonHalalRevenuePercent: 0,
      nonHalalRevenueSource: undefined,
      debtRatioPercent,
      debtRatioStatus: item.shariah_compliance?.is_debt_compliant === false ? 'fail' : 'pass',
      cashAndSecuritiesRatioPercent: 8.5,
      cashRatioStatus: 'pass',
      purificationPercent: 0.25,
    },
    fundamentals: {
      peRatio: item.metrics?.pe_ratio ? Number(item.metrics.pe_ratio) : 0,
      pbRatio: item.metrics?.price_to_book ? Number(item.metrics.price_to_book) : 0,
      roePercent: item.metrics?.roe ? Number((Number(item.metrics.roe) * 100).toFixed(2)) : 0,
      rocePercent: 14.2,
      debtToEquity: debtRatioNum,
      freeCashFlowCr: 0,
      dividendYield: item.metrics?.dividend_yield ? Number((Number(item.metrics.dividend_yield) * 100).toFixed(2)) : 0,
      week52High: item.metrics?.fifty_two_week_high ? Number(item.metrics.fifty_two_week_high) : 0,
      week52Low: item.metrics?.fifty_two_week_low ? Number(item.metrics.fifty_two_week_low) : 0,
    },
    lastUpdated: item.market_date || 'Live',
    isNifty50: item.country === 'India' && mcap >= 500000000000,
    rawMarketCap: mcap,
    trader_indicators: item.trader_indicators,
  };
}
