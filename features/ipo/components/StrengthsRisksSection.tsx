import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface StrengthsRisksSectionProps {
  companyName: string;
  strengths?: string[] | null;
  risks?: string[] | null;
}

export function StrengthsRisksSection({ companyName, strengths, risks }: StrengthsRisksSectionProps) {
  const groups = [
    { title: 'Strengths', items: strengths, Icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400' },
    { title: 'Key risks', items: risks, Icon: AlertTriangle, color: 'text-rose-600 dark:text-rose-400' },
  ].filter(group => group.items?.length);
  if (!groups.length) return null;

  return (
    <section id="strengths-risks" aria-label={`${companyName} IPO analysis`} className="grid scroll-mt-32 gap-5 lg:grid-cols-2">
      {groups.map(({ title, items, Icon, color }) => (
        <div key={title} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">{title}</h2>
          <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {items?.map((item, index) => (
              <li key={index} className="flex gap-3 py-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                <Icon aria-hidden className={`mt-1 size-4 shrink-0 ${color}`} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
