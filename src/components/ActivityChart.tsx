import React, { useMemo, useState } from 'react';
import { Transaction } from '../types/banking';

interface ActivityChartProps {
  transactions: Transaction[];
  currentBalance: number;
}

interface DayBucket {
  label: string;
  deposits: number;
  outflows: number;
  net: number;
}

export const ActivityChart: React.FC<ActivityChartProps> = ({
  transactions,
  currentBalance,
}) => {
  const [range, setRange] = useState<'7D' | '14D' | 'ALL'>('14D');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const buckets = useMemo<DayBucket[]>(() => {
    const daysCount = range === '7D' ? 7 : range === '14D' ? 14 : 21;
    const map = new Map<string, DayBucket>();

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400 * 1000);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      map.set(key, { label, deposits: 0, outflows: 0, net: 0 });
    }

    const completed = transactions.filter((t) => t.status === 'COMPLETED');
    for (const tx of completed) {
      const key = tx.timestamp.slice(0, 10);
      const bucket = map.get(key);
      if (!bucket) continue;
      if (tx.type === 'DEPOSIT') {
        bucket.deposits += tx.amount;
        bucket.net += tx.amount;
      } else {
        bucket.outflows += tx.amount;
        bucket.net -= tx.amount;
      }
    }

    return Array.from(map.values());
  }, [transactions, range]);

  const maxVal = useMemo(() => {
    let m = 500;
    for (const b of buckets) {
      m = Math.max(m, b.deposits, b.outflows);
    }
    return m * 1.15;
  }, [buckets]);

  const chartWidth = 680;
  const chartHeight = 220;
  const padX = 24;
  const padY = 18;
  const innerW = chartWidth - padX * 2;
  const innerH = chartHeight - padY * 2;

  const activeBucket = hoveredIdx !== null ? buckets[hoveredIdx] : null;

  return (
    <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Transaction Activity & Cashflow
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            Current ledger balance: ₹{currentBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-500" />
              Deposits
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-indigo-400 dark:bg-cyan-400" />
              Withdrawals & Transfers
            </span>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(['7D', '14D', 'ALL'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  range === r
                    ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive SVG Bar & Trend Chart */}
      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-56 overflow-visible"
          role="img"
          aria-label="Transaction activity chart"
        >
          {/* Horizontal gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((step) => {
            const y = padY + innerH - step * innerH;
            return (
              <g key={step}>
                <line
                  x1={padX}
                  x2={chartWidth - padX}
                  y1={y}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800/80"
                  strokeDasharray="3 3"
                />
              </g>
            );
          })}

          {/* Grouped bars per day */}
          {buckets.map((bucket, idx) => {
            const slotW = innerW / buckets.length;
            const barW = Math.max(4, Math.min(12, slotW * 0.34));
            const centerX = padX + idx * slotW + slotW / 2;

            const depH = (bucket.deposits / maxVal) * innerH;
            const outH = (bucket.outflows / maxVal) * innerH;
            const isHovered = hoveredIdx === idx;

            return (
              <g
                key={bucket.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {/* Hover highlight column */}
                <rect
                  x={padX + idx * slotW}
                  y={padY}
                  width={slotW}
                  height={innerH}
                  rx={4}
                  className={
                    isHovered
                      ? 'fill-slate-100/80 dark:fill-slate-800/40'
                      : 'fill-transparent'
                  }
                />

                {/* Deposit bar */}
                <rect
                  x={centerX - barW - 1}
                  y={padY + innerH - Math.max(depH, bucket.deposits > 0 ? 4 : 2)}
                  width={barW}
                  height={Math.max(depH, bucket.deposits > 0 ? 4 : 2)}
                  rx={3}
                  className={
                    bucket.deposits > 0
                      ? 'fill-blue-600 dark:fill-blue-500 transition-opacity'
                      : 'fill-slate-200 dark:fill-slate-800/60'
                  }
                />

                {/* Outflow bar */}
                <rect
                  x={centerX + 1}
                  y={padY + innerH - Math.max(outH, bucket.outflows > 0 ? 4 : 2)}
                  width={barW}
                  height={Math.max(outH, bucket.outflows > 0 ? 4 : 2)}
                  rx={3}
                  className={
                    bucket.outflows > 0
                      ? 'fill-indigo-400 dark:fill-cyan-400 transition-opacity'
                      : 'fill-slate-200 dark:fill-slate-800/60'
                  }
                />

                {/* Sparse x-axis labels */}
                {(idx === 0 || idx === buckets.length - 1 || idx % Math.ceil(buckets.length / 5) === 0) && (
                  <text
                    x={centerX}
                    y={chartHeight - 2}
                    textAnchor="middle"
                    className="fill-slate-400 dark:fill-slate-500 text-[10px]"
                  >
                    {bucket.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Clean summary readout bar below chart */}
        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            {activeBucket ? `Activity on ${activeBucket.label}` : 'Hover any day column to inspect exact cashflow'}
          </span>
          <div className="flex items-center gap-4 font-mono tabular-nums">
            <span className="text-blue-600 dark:text-blue-400">
              In: +₹{(activeBucket ? activeBucket.deposits : buckets.reduce((a, b) => a + b.deposits, 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-indigo-600 dark:text-cyan-400">
              Out: -₹{(activeBucket ? activeBucket.outflows : buckets.reduce((a, b) => a + b.outflows, 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
