import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Bell,
  FileText,
  TrendingUp,
} from 'lucide-react';
import {
  BankAccount,
  BankNotification,
  NavSection,
  Transaction,
} from '../types/banking';
import { ActivityChart } from './ActivityChart';

interface DashboardViewProps {
  account: BankAccount;
  transactions: Transaction[];
  notifications: BankNotification[];
  onNavigate: (section: NavSection) => void;
  onSelectReceipt: (tx: Transaction) => void;
}

function useAnimatedNumber(target: number, duration = 450): number {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    const start = display;
    const diff = target - start;
    if (Math.abs(diff) < 0.01) {
      setDisplay(target);
      return;
    }
    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(start + diff * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return display;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  account,
  transactions,
  notifications,
  onNavigate,
  onSelectReceipt,
}) => {
  const accountTransactions = useMemo(
    () =>
      transactions.filter(
        (t) =>
          t.accountNumber === account.accountNumber ||
          t.targetAccountNumber === account.accountNumber
      ),
    [transactions, account.accountNumber]
  );

  const metrics = useMemo(() => {
    let totalDeposits = 0;
    let totalWithdrawals = 0;
    for (const tx of accountTransactions) {
      if (tx.status !== 'COMPLETED') continue;
      if (tx.type === 'DEPOSIT') {
        totalDeposits += tx.amount;
      } else if (tx.type === 'TRANSFER' && tx.targetAccountNumber === account.accountNumber) {
        totalDeposits += tx.amount;
      } else {
        totalWithdrawals += tx.amount;
      }
    }
    return {
      totalDeposits,
      totalWithdrawals,
      count: accountTransactions.length,
    };
  }, [accountTransactions, account.accountNumber]);

  const spendingBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of accountTransactions) {
      if (tx.status !== 'COMPLETED') continue;
      if (tx.type === 'WITHDRAWAL' || (tx.type === 'TRANSFER' && tx.accountNumber === account.accountNumber)) {
        map.set(tx.category, (map.get(tx.category) || 0) + tx.amount);
      }
    }
    const entries = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((sum, [, val]) => sum + val, 0) || 1;
    return entries.map(([category, amount]) => ({
      category,
      amount,
      percent: Math.round((amount / total) * 100),
    }));
  }, [accountTransactions, account.accountNumber]);

  const animatedBalance = useAnimatedNumber(account.balance);
  const animatedDeposits = useAnimatedNumber(metrics.totalDeposits);
  const animatedWithdrawals = useAnimatedNumber(metrics.totalWithdrawals);

  const recent = accountTransactions.slice(0, 6);
  const liveFeed = notifications.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Primary Hero Balance + Quick Actions Strip */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0D1A35] via-[#0E2147] to-[#122B5C] text-white border border-blue-500/20 p-6 md:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="text-xs text-blue-200/80 font-medium">
            {account.accountTier} · Account {account.accountNumber}
          </div>
          <div className="font-display text-3xl md:text-4xl font-bold font-mono tabular-nums tracking-tight mt-1.5">
            ₹{animatedBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-slate-300 mt-1.5">
            Available simulated balance for {account.customerName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('deposit')}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <ArrowDownLeft className="w-4 h-4" />
            Deposit Funds
          </button>
          <button
            type="button"
            onClick={() => onNavigate('withdraw')}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <ArrowUpRight className="w-4 h-4" />
            Withdraw
          </button>
          <button
            type="button"
            onClick={() => onNavigate('transfer')}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <ArrowLeftRight className="w-4 h-4" />
            Transfer Money
          </button>
        </div>
      </section>

      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Account Balance</div>
          <div className="font-display text-2xl font-bold font-mono tabular-nums mt-2 text-slate-900 dark:text-white">
            ₹{animatedBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-1.5 inline-flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            Protected by synchronized lock
          </div>
        </div>

        <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Deposits</div>
          <div className="font-display text-2xl font-bold font-mono tabular-nums mt-2 text-emerald-600 dark:text-emerald-400">
            +₹{animatedDeposits.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            Cumulative inflows credited
          </div>
        </div>

        <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Withdrawals & Outflows</div>
          <div className="font-display text-2xl font-bold font-mono tabular-nums mt-2 text-slate-900 dark:text-white">
            -₹{animatedWithdrawals.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            Debits and peer transfers
          </div>
        </div>

        <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Number of Transactions</div>
          <div className="font-display text-2xl font-bold font-mono tabular-nums mt-2 text-slate-900 dark:text-white">
            {metrics.count}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            Recorded on account ledger
          </div>
        </div>
      </section>

      {/* Main Chart + Spending Analytics Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <ActivityChart
            transactions={accountTransactions}
            currentBalance={account.balance}
          />
        </div>

        {/* Interactive Spending Analytics + Live Feed */}
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Spending Analytics
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
              Outflow distribution by category
            </p>

            {spendingBreakdown.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                No completed withdrawals or outgoing transfers recorded yet.
              </p>
            ) : (
              <div className="space-y-3.5">
                {spendingBreakdown.map((item) => (
                  <div key={item.category}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {item.category}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        ₹{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} · {item.percent}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 transition-all duration-300"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Notification Activity Feed */}
          <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Live Activity Alerts
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('notifications')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                View all
              </button>
            </div>

            {liveFeed.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">No recent alerts.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {liveFeed.map((ntf) => (
                  <div key={ntf.id} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                        <Bell className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        {ntf.title}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                        {new Date(ntf.timestamp).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {ntf.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recent Transactions Table */}
      <section className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Recent Transactions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest entries across deposits, withdrawals, and transfers
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('transactions')}
            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            Full history
          </button>
        </div>

        {recent.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
              No transactions found for this account yet.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('deposit')}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
            >
              Make First Deposit
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/40">
                  <th className="py-3 px-6 font-medium">Transaction ID</th>
                  <th className="py-3 px-4 font-medium">Description</th>
                  <th className="py-3 px-4 font-medium">Type</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Amount</th>
                  <th className="py-3 px-6 font-medium text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
                {recent.map((tx) => {
                  const isCredit =
                    tx.type === 'DEPOSIT' ||
                    (tx.type === 'TRANSFER' && tx.targetAccountNumber === account.accountNumber);

                  return (
                    <tr
                      key={tx.transactionId}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3 px-6 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {tx.transactionId}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 dark:text-white">
                          {tx.description}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {new Date(tx.timestamp).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                        {tx.type}
                      </td>
                      <td className="py-3 px-4 text-xs font-medium">
                        <span
                          className={
                            tx.status === 'COMPLETED'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }
                        >
                          {tx.status === 'COMPLETED' ? 'Completed' : 'Failed'}
                        </span>
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                          tx.status === 'FAILED'
                            ? 'text-slate-400 line-through'
                            : isCredit
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {isCredit ? '+' : '-'}₹
                        {tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectReceipt(tx)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Receipt
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
