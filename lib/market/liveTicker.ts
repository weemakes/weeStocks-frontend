import 'server-only';

export interface TickerItem {
  name: string;
  value: string;
  change?: string;
  up?: boolean;
  href: string;
}

const BACKEND = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'https://webapi.weestox.com'
).replace(/\/$/, '');

async function fetchJson(path: string) {
  const res = await fetch(`${BACKEND}${path}`, {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`Ticker fetch failed: ${path} (${res.status})`);
  return res.json();
}

function formatInrChange(change?: number | null): { change?: string; up?: boolean } {
  if (typeof change !== 'number' || !Number.isFinite(change) || change === 0) {
    return {};
  }
  const abs = Math.abs(change).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  return {
    change: `${change > 0 ? '+' : '-'}₹${abs}`,
    up: change > 0,
  };
}

function formatPctChange(pct?: number | string | null): { change?: string; up?: boolean } {
  const num = typeof pct === 'string' ? Number(pct) : pct;
  if (typeof num !== 'number' || !Number.isFinite(num) || num === 0) {
    return {};
  }
  return {
    change: `${num > 0 ? '+' : ''}${num.toFixed(2)}%`,
    up: num > 0,
  };
}

/**
 * Fetches real-time ticker items from the WeeStox backend.
 * Returns only verified live items — never hardcoded stale prices.
 */
export async function getLiveTickerItems(): Promise<TickerItem[]> {
  const items: TickerItem[] = [];

  try {
    const [goldRes, silverRes, platinumRes, stocksRes, ipoRes] = await Promise.allSettled([
      fetchJson('/metals/latest-price?city_id=1&metal=gold'),
      fetchJson('/metals/latest-price?city_id=1&metal=silver'),
      fetchJson('/metals/latest-price?city_id=1&metal=platinum'),
      fetchJson('/stocks?country=India&limit=6'),
      fetchJson('/v2/ipos?type=mainboard&limit=25'),
    ]);

    if (goldRes.status === 'fulfilled') {
      const priceTable = goldRes.value?.data?.priceTable;
      const row10g = Array.isArray(priceTable)
        ? priceTable.find((r: { gram?: number }) => r.gram === 10)
        : null;
      const gold24 = row10g?.['24K'];
      const gold22 = row10g?.['22K'];
      if (typeof gold24?.price === 'number' && gold24.price > 0) {
        items.push({
          name: 'GOLD 24K (10g)',
          value: `₹${Math.round(gold24.price).toLocaleString('en-IN')}`,
          ...formatInrChange(gold24.change),
          href: '/gold',
        });
      }
      if (typeof gold22?.price === 'number' && gold22.price > 0) {
        items.push({
          name: 'GOLD 22K (10g)',
          value: `₹${Math.round(gold22.price).toLocaleString('en-IN')}`,
          ...formatInrChange(gold22.change),
          href: '/gold',
        });
      }
    }

    if (silverRes.status === 'fulfilled') {
      const priceTable = silverRes.value?.data?.priceTable;
      const row1kg = Array.isArray(priceTable)
        ? priceTable.find((r: { gram?: number }) => r.gram === 1000)
        : null;
      if (typeof row1kg?.today === 'number' && row1kg.today > 0) {
        items.push({
          name: 'SILVER (1kg)',
          value: `₹${Math.round(row1kg.today).toLocaleString('en-IN')}`,
          ...formatInrChange(row1kg.change),
          href: '/silver',
        });
      }
    }

    if (platinumRes.status === 'fulfilled') {
      const priceTable = platinumRes.value?.data?.priceTable;
      const row1g = Array.isArray(priceTable)
        ? priceTable.find((r: { gram?: number }) => r.gram === 1)
        : null;
      if (typeof row1g?.today === 'number' && row1g.today > 0) {
        items.push({
          name: 'PLATINUM (1g)',
          value: `₹${Math.round(row1g.today).toLocaleString('en-IN')}`,
          ...formatInrChange(row1g.change),
          href: '/platinum',
        });
      }
    }

    if (ipoRes.status === 'fulfilled') {
      const ipos = ipoRes.value?.data?.ipos;
      if (Array.isArray(ipos)) {
        const openIpos = ipos.filter(
          (i: { status?: string }) => (i.status || '').toLowerCase() === 'open',
        );
        if (openIpos.length > 0) {
          const topGmp = openIpos
            .map((i: { gmp?: { percentage?: number | null } }) => Number(i.gmp?.percentage))
            .filter((n: number) => Number.isFinite(n) && n > 0)
            .sort((a: number, b: number) => b - a)[0];
          items.push({
            name: 'OPEN IPOS',
            value: `${openIpos.length} Live`,
            ...(topGmp ? { change: `Up to +${topGmp.toFixed(0)}% GMP`, up: true } : {}),
            href: '/ipo?status=open',
          });
        }
      }
    }

    if (stocksRes.status === 'fulfilled') {
      const stocks = stocksRes.value?.data;
      if (Array.isArray(stocks)) {
        for (const stock of stocks.slice(0, 4)) {
          if (stock?.symbol && typeof stock.latest_price === 'number' && stock.latest_price > 0) {
            items.push({
              name: String(stock.symbol).toUpperCase(),
              value: `₹${stock.latest_price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`,
              ...formatPctChange(stock.change_percentage),
              href: `/stocks/${encodeURIComponent(String(stock.symbol).toUpperCase())}`,
            });
          }
        }
      }
    }
  } catch (err) {
    console.error('Failed to build live ticker items:', err);
  }

  return items;
}
