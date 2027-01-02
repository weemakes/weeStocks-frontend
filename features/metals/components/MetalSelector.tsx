"use client";

/**
 * MetalSelector Component
 * Navigation between different precious metals
 */

import Link from "next/link";
import { Sparkles, Coins, Gem } from "lucide-react";
import type { Metal } from "../types";
import { METAL_CONFIG } from "../types";

interface MetalSelectorProps {
  currentMetal: Metal;
  citySlug?: string;
}

export function MetalSelector({ currentMetal, citySlug }: MetalSelectorProps) {
  const metals: Metal[] = ["gold", "silver", "platinum"];

  const getMetalPath = (metal: Metal): string => {
    if (citySlug) {
      return `/${metal}/${citySlug}`;
    }
    return `/${metal}`;
  };

  const getIcon = (metal: Metal) => {
    switch (metal) {
      case "gold":
        return <Coins className="w-4 h-4" />;
      case "silver":
        return <Sparkles className="w-4 h-4" />;
      case "platinum":
        return <Gem className="w-4 h-4" />;
    }
  };

  return (
    <div className="inline-flex w-full sm:w-auto rounded-full border border-line/80 bg-white/90 dark:bg-slate-900/90 p-1 shadow-xs backdrop-blur-sm">
      {metals.map((metal) => {
        const isActive = metal === currentMetal;
        const config = METAL_CONFIG[metal];

        const activeStyles = {
          gold: "bg-gradient-to-b from-[#FEF6DF] to-[#F9E7B6] text-[#7A5200] border border-[#E6C56B] dark:from-amber-500/25 dark:to-amber-500/15 dark:text-[#FCD34D] dark:border-amber-400/50 shadow-xs font-bold",
          silver: "bg-slate-100 text-slate-900 border border-slate-300 dark:bg-slate-700/70 dark:text-white dark:border-slate-500 shadow-xs font-bold",
          platinum: "bg-sky-50 text-sky-900 border border-sky-300 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-400/50 shadow-xs font-bold",
        }[metal];

        return (
          <Link
            key={metal}
            href={getMetalPath(metal)}
            className={`
              flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 sm:px-5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-sm font-semibold transition-all border
              ${
                isActive
                  ? activeStyles
                  : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-slate-800/60"
              }
            `}
          >
            {getIcon(metal)}
            <span>{config.displayName}</span>
          </Link>
        );
      })}
    </div>
  );
}
