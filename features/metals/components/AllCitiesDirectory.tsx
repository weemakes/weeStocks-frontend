"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, MapPin } from "lucide-react";
import type { Metal } from "../types";

export interface DirectoryCityItem {
  id: number;
  name: string;
  slug: string;
}

interface AllCitiesDirectoryProps {
  metal: Metal;
  cities: DirectoryCityItem[];
}

export function AllCitiesDirectory({ metal, cities }: AllCitiesDirectoryProps) {
  const [query, setQuery] = useState("");

  const sortedAndFiltered = useMemo(() => {
    const clean = [...cities]
      .filter((c) => c.slug?.trim() && c.name?.trim())
      .sort((a, b) => a.name.localeCompare(b.name));
    if (!query.trim()) return clean;
    const q = query.trim().toLowerCase();
    return clean.filter((c) => c.name.toLowerCase().includes(q));
  }, [cities, query]);

  if (cities.length === 0) return null;

  const metalLabel = metal === "gold" ? "Gold" : metal === "silver" ? "Silver" : "Platinum";

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-muted">
          Showing <span className="font-bold text-ink">{sortedAndFiltered.length}</span> cities in India with live {metalLabel.toLowerCase()} rate pages
        </p>
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-quiet absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={`Find your city (e.g. Jaipur, Kochi)...`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-panel/70 border border-line/80 rounded-lg text-xs text-ink placeholder:text-quiet outline-none focus:border-accent transition-colors"
          />
        </div>
      </div>

      {sortedAndFiltered.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {sortedAndFiltered.map((city) => (
            <Link
              key={city.slug}
              href={`/${metal}/${encodeURIComponent(city.slug)}`}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-panel/40 border border-line/70 hover:border-accent/50 hover:bg-well/60 text-xs font-medium text-body hover:text-ink transition-all truncate"
            >
              <MapPin className="w-3 h-3 text-quiet shrink-0" />
              <span className="truncate">{city.name}</span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted py-4 text-center bg-panel/30 border border-line/60 rounded-xl">
          No cities found matching &quot;{query}&quot;.
        </p>
      )}
    </div>
  );
}
