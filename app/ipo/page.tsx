import Link from 'next/link';
import PageFaq from '@/components/seo/PageFaq';
import { IpoTimeline, shortIpoDate } from '@/features/ipo/components/IpoTimeline';
import { IPO_FAQS } from '@/lib/seo/faqs';
import {
  Banknote,
  AlertTriangle,
  ChevronRight,
  ArrowUpDown,
  ChevronLeft,
  ExternalLink,
} from 'lucide-react';
import { getIPOList } from '@/features/ipo/api';
import { IPOQueryParams, IPOV2ListItem } from '@/features/ipo/types';
import { GMPDisclaimer, IpoCompanyLogo } from '@/features/ipo/components';
import IPOFilters from './components/IPOFilters';
import type { Metadata } from 'next';
import { displayValue, displayNumber } from '@/features/ipo/utils/display';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://weestox.com';

interface IPOPageProps {
  searchParams: Promise<IPOQueryParams>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }: IPOPageProps): Promise<Metadata> {
  const params = await searchParams;
  const status = typeof params.status === 'string' && params.status !== 'all' ? params.status : null;
  const category = typeof params.category === 'string' && params.category !== 'all' ? params.category : null;
  const page = Number(params.page) > 1 ? Number(params.page) : null;
  const canonicalParams = new URLSearchParams();
  if (status) canonicalParams.set('status', status);
  if (category) canonicalParams.set('category', category);
  if (page) canonicalParams.set('page', String(page));
  const qualifier = status
    ? `${status.charAt(0).toUpperCase() + status.slice(1)}`
    : category
      ? `${category.toUpperCase()}`
      : null;
  const canonical = `/ipo${canonicalParams.size ? `?${canonicalParams}` : ''}`;
  const title = `${qualifier ? `${qualifier} IPOs — ` : ''}Live IPO GMP Today, Subscription Status & Allotment Updates | WeeStox`;
  const description = 'Track live Indian IPO Grey Market Premium (GMP) today, expected listing prices, QIB/NII/Retail subscription demand, allotment dates and AAOIFI Shariah compliance screening.';
  const hasNonCanonicalFilter = Boolean(params.search || params.sort || params.halal || params.snapshot_date || params.type || params.active_gmp);
  const ogImageUrl = `${SITE_URL}/og-image.png`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: hasNonCanonicalFilter ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: 'website',
      url: canonical,
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: 'WeeStox IPO Grey Market Premium (GMP) & Updates',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

function getStatusBadge(status: string) {
  switch (status?.toLowerCase()) {
    case 'open':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30';
    case 'upcoming':
      return 'bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/30';
    case 'closed':
      return 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30';
    case 'listed':
      return 'bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-700/40 dark:text-slate-400 dark:border-slate-700/60';
    default:
      return 'bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
}

function getGmpDisplay(gmp: IPOV2ListItem['gmp']) {
  if (!gmp || gmp.value == null || !Number.isFinite(Number(gmp.value))) {
    return {
      hasGmp: false,
      text: '—',
      color: 'text-slate-500',
    };
  }

  const isPositive = gmp.value > 0;

  return {
    hasGmp: true,
    text: displayValue(gmp.display, `₹${gmp.value}${gmp.percentage != null && Number.isFinite(Number(gmp.percentage)) ? ` (${Number(gmp.percentage).toFixed(2)}%)` : ''}`),
    color: isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400',
  };
}

export default async function IPOPage({ searchParams }: IPOPageProps) {
  const params = await searchParams;

  const ipoListData = await getIPOList({
      status: params.status || 'all',
      type: params.type,
      category: params.category,
      search: params.search,
      sort: params.sort || 'newest',
      snapshot_date: params.snapshot_date,
      halal: params.halal,
      active_gmp: params.active_gmp,
      page: params.page ? parseInt(String(params.page)) : 1,
      limit: params.limit ? parseInt(String(params.limit)) : 20,
  });

  const { ipos, summary, total, page, total_pages, snapshot_date } = ipoListData.data;
  const listJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Indian IPO GMP and subscription status',
    url: `${SITE_URL}/ipo`,
    numberOfItems: total,
    itemListElement: ipos.map((ipo, index) => ({
      '@type': 'ListItem',
      position: (page - 1) * 20 + index + 1,
      name: `${ipo.company_name} IPO`,
      url: `${SITE_URL}/ipo/${encodeURIComponent(ipo.slug)}`,
    })),
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: IPO_FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  const getListUrl = (sortKey: string, pageNumber?: number) => {
    const p = new URLSearchParams();
    if (params.status && params.status !== 'all') p.set('status', params.status);
    if (params.type && params.type !== 'all') p.set('type', params.type);
    if (params.category && params.category !== 'all') p.set('category', params.category);
    if (params.search) p.set('search', params.search);
    if (params.halal) p.set('halal', params.halal);
    if (params.active_gmp) p.set('active_gmp', params.active_gmp);
    if (params.snapshot_date) p.set('snapshot_date', params.snapshot_date);
    if (params.limit) p.set('limit', String(params.limit));
    if (pageNumber) p.set('page', String(pageNumber));
    p.set('sort', sortKey);
    return `/ipo?${p.toString()}`;
  };

  return (
    <div className="bg-canvas min-h-screen py-6 md:py-4 pb-8 text-body">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([listJsonLd, faqJsonLd]).replace(/</g, '\\u003c') }}
      />
      <div className="mx-auto max-w-[1740px] px-4 sm:px-6 lg:px-8 xl:px-12">
        {/* Breadcrumb & Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
              <Link href="/" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3 h-3 text-slate-400 dark:text-slate-600" />
              <span className="text-slate-800 dark:text-slate-200 font-medium">IPO Intelligence</span>
            </div>

            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2.5">
                <Banknote className="w-7 h-7 text-emerald-600 dark:text-emerald-400 shrink-0" />
                IPO tracker
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                GMP & subscription
              </span>
            </div>

            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
              Track latest GMP, expected listing price, and subscription status for upcoming and live IPOs.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-lg shrink-0 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Last Updated: <strong className="text-slate-800 dark:text-slate-200">{snapshot_date || '—'}</strong></span>
            </div>
          </div>
        </div>

        {/* SEBI Compliance / Educational Disclaimer */}
        <GMPDisclaimer className="mb-4" />

        {/* Filters Toolbar with Integrated Segmented Pills & Toggles */}
        <IPOFilters
          currentParams={params}
          totalResults={total}
          page={page}
          totalPages={total_pages}
          limit={ipoListData.data.limit}
          summary={summary}
          filterCounts={ipoListData.data.filter_counts}
        />

        {(() => {
          const displayIpos = params.active_gmp === 'true'
            ? ipos.filter((ipo) => ipo.gmp?.value != null && Number(ipo.gmp.value) > 0)
            : ipos;

          return displayIpos && displayIpos.length > 0 ? (
            <div className="mb-6">
              <div className="grid gap-3 xl:block xl:rounded-xl xl:border xl:border-slate-200 dark:xl:border-slate-800">
                <div className="hidden xl:sticky xl:top-16 xl:z-10 xl:grid grid-cols-[1.6fr_1fr_1.2fr_2fr_1fr_1.15fr_1fr] items-center gap-4 rounded-t-xl bg-slate-100 dark:bg-slate-800 px-5 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span>Company</span><span>Next event</span><span>Issue price & lot</span><span>IPO schedule</span>
                  <Link className="inline-flex items-center gap-1" href={getListUrl(params.sort === 'gmp_desc' ? 'gmp_asc' : 'gmp_desc')}>
                    GMP <ArrowUpDown className="size-3.5" />
                  </Link>
                  <span>Est. profit / lot</span>
                  <span>Subscription</span>
                </div>
                {displayIpos.map((ipo) => {
                  const gmp = getGmpDisplay(ipo.gmp);
                  const status = ipo.status?.toLowerCase();
                  const showEstimate = gmp.hasGmp && status !== 'listed';
                  const profit = ipo.est_profit ?? (ipo.lot_size && showEstimate ? ipo.gmp.value * ipo.lot_size : null);
                  const listing = ipo.est_listing ?? (ipo.issue_price && showEstimate ? ipo.issue_price + ipo.gmp.value : null);
                  const isSme = ipo.type?.toLowerCase().includes('sme') && (ipo.open_date || '9999') >= '2025-07-01';
                  const minimum = isSme && ipo.issue_price && ipo.lot_size
                    ? displayNumber(ipo.issue_price * ipo.lot_size * 2, '₹')
                    : displayValue(ipo.min_investment_display, displayNumber(ipo.min_investment, '₹'));
                  const event = status === 'open' ? 'Closes' : status === 'upcoming' ? 'Opens'
                    : status === 'listed' ? 'Listed' : ipo.is_allotment_out ? 'Listing' : 'Allotment';
                  const date = status === 'open' ? ipo.close_date : status === 'upcoming' ? ipo.open_date
                    : status === 'listed' || ipo.is_allotment_out ? ipo.listing_date_display || ipo.listing_date : ipo.allotment_date;
                  const verdict = ipo.halal_status === 'halal' ? 'Halal' : ipo.halal_status === 'not_halal'
                    ? 'Non-halal' : ipo.halal_status === 'doubtful' ? 'Doubtful' : 'Pending';
                  return (
                    <article key={ipo.id} className="relative grid grid-cols-2 items-center gap-3 break-words rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 xl:grid-cols-[1.6fr_1fr_1.2fr_2fr_1fr_1.15fr_1fr] xl:gap-4 xl:rounded-none xl:border-x-0 xl:border-b-0 xl:px-5 xl:last:rounded-b-xl hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20">
                      <div className="flex items-center gap-2">
                        <IpoCompanyLogo src={ipo.logo_url} name={ipo.company_name} size="md" />
                        <div className="min-w-0">
                          <Link href={`/ipo/${ipo.slug}`} prefetch={false} className="break-words text-sm font-bold text-slate-900 after:absolute after:inset-0 hover:text-emerald-700 dark:text-slate-100">
                            {ipo.company_name}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            {ipo.type}
                            <span className={verdict === 'Halal' ? 'font-semibold text-emerald-700 dark:text-emerald-300' : 'font-medium'}>
                              {verdict}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <span className={`inline-block rounded px-1.5 py-0.5 font-medium ${getStatusBadge(ipo.status)}`}>{ipo.status}</span>
                        <div className="mt-1 font-medium text-slate-800 dark:text-slate-200">{event} {shortIpoDate(date)}</div>
                        {ipo.is_allotment_out && (ipo.allotment_url || ipo.registrar_url) && (
                          <a href={ipo.allotment_url || ipo.registrar_url || undefined} target="_blank" rel="noopener noreferrer" className="relative z-10 inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                            Check allotment <ExternalLink className="size-3" />
                          </a>
                        )}
                      </div>
                      <div className="break-words">
                        <span className="xl:hidden">Issue price & lot</span>
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{displayValue(ipo.issue_price_display, displayNumber(ipo.issue_price, '₹'))}</div>
                        <div>{isSme && "2 lots · "}{displayValue(ipo.lot_size_display, displayNumber(ipo.lot_size, '', ' shares'))}{isSme && " / lot"}</div>
                        <div>Min. {minimum}</div>
                      </div>
                      <div className="order-last col-span-2 xl:order-none xl:col-span-1">
                        <IpoTimeline status={ipo.status} declared={ipo.is_allotment_out} dates={[ipo.open_date, ipo.close_date, ipo.allotment_date || ipo.allotment_declared_at, ipo.listing_date || ipo.listing_date_display]} />
                      </div>
                      <div>
                        <span className="xl:hidden">GMP</span>
                        <div className={`text-sm font-bold ${gmp.color}`}>{gmp.text}</div>
                      </div>
                      <div>
                        <span className="xl:hidden">Est. profit / lot</span>
                        <div className={`text-sm font-bold tabular-nums ${profit && profit > 0 ? 'text-emerald-700 dark:text-emerald-300' : profit && profit < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500'}`}>
                          {showEstimate ? displayNumber(profit, profit && profit > 0 ? '+₹' : '₹') : '—'}
                        </div>
                        {showEstimate && <div>Listing {displayValue(ipo.est_listing_display, displayNumber(listing, '₹'))}</div>}
                      </div>
                      <div>
                        <span className="xl:hidden">Subscription</span>
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{displayValue(ipo.subscription_display, displayNumber(ipo.subscription_times, '', '×'))}</div>
                        {ipo.ipo_size_display && <div>{ipo.ipo_size_display} issue</div>}
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Pagination Bar */}
              {total_pages > 1 && (
                <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <div>
                    Page <strong className="text-slate-800 dark:text-slate-200">{page}</strong> of{' '}
                    <strong className="text-slate-800 dark:text-slate-200">{total_pages}</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    {page > 1 && (
                      <Link
                        href={getListUrl(params.sort || 'newest', page - 1)}
                        className="px-2.5 py-1 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1 shadow-xs"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" /> Previous
                      </Link>
                    )}
                    {page < total_pages && (
                      <Link
                        href={getListUrl(params.sort || 'newest', page + 1)}
                        className="px-2.5 py-1 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1 shadow-xs"
                      >
                        Next <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center shadow-sm">
              <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3 opacity-80" />
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200 mb-1">No IPOs found for selected filters</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
                Try clearing your search keyword or switching between Mainboard and SME tabs.
              </p>
              <Link
                href="/ipo"
                className="btn btn-primary text-xs"
              >
                Reset All Filters
              </Link>
            </div>
          );
        })()}

      </div>
      <PageFaq title="IPO GMP, subscription and allotment FAQs" items={IPO_FAQS} schema={false} links={[{ label: 'Stock screener', href: '/stocks' }]} />
    </div>
  );
}
