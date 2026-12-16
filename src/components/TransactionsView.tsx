import React, { useMemo, useState } from 'react';
import { Download, FileText, Search } from 'lucide-react';
import { BankAccount, Transaction } from '../types/banking';

interface TransactionsViewProps {
  account: BankAccount;
  transactions: Transaction[];
  onSelectReceipt: (tx: Transaction) => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  account,
  transactions,
  onSelectReceipt,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | Transaction['type']>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | Transaction['status']>('ALL');

  const accountTransactions = useMemo(
    () =>
      transactions.filter(
        (t) =>
          t.accountNumber === account.accountNumber ||
          t.targetAccountNumber === account.accountNumber
      ),
    [transactions, account.accountNumber]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accountTransactions.filter((t) => {
      if (typeFilter !== 'ALL' && t.type !== typeFilter) return false;
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.transactionId.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (t.counterpartyName && t.counterpartyName.toLowerCase().includes(q)) ||
        (t.targetAccountNumber && t.targetAccountNumber.toLowerCase().includes(q))
      );
    });
  }, [accountTransactions, search, typeFilter, statusFilter]);

  const exportCsv = () => {
    const headers = ['Transaction ID', 'Timestamp', 'Type', 'Status', 'Amount', 'Balance After', 'Description'];
    const rows = filtered.map((t) => [
      t.transactionId,
      t.timestamp,
      t.type,
      t.status,
      t.amount.toFixed(2),
      t.balanceAfter.toFixed(2),
      `"${t.description.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NexusBank_${account.accountNumber}_Statement.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Search & Filters Toolbar */}
      <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Transaction ID, memo, or account..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(['ALL', 'DEPOSIT', 'WITHDRAWAL', 'TRANSFER'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  typeFilter === type
                    ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {type === 'ALL' ? 'All Types' : type.charAt(0) + type.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | Transaction['status'])}
            aria-label="Filter by transaction status"
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="FAILED">Failed</option>
          </select>

          <button
            type="button"
            onClick={exportCsv}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No transactions match your current filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setTypeFilter('ALL');
                setStatusFilter('ALL');
              }}
              className="mt-3 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/40">
                  <th className="py-3.5 px-6 font-medium">Transaction ID</th>
                  <th className="py-3.5 px-4 font-medium">Date & Time</th>
                  <th className="py-3.5 px-4 font-medium">Type</th>
                  <th className="py-3.5 px-4 font-medium">Description</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-4 font-medium text-right">Amount</th>
                  <th className="py-3.5 px-6 font-medium text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
                {filtered.map((tx) => {
                  const isCredit =
                    tx.type === 'DEPOSIT' ||
                    (tx.type === 'TRANSFER' && tx.targetAccountNumber === account.accountNumber);

                  return (
                    <tr
                      key={tx.transactionId}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3.5 px-6 font-mono text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {tx.transactionId}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {new Date(tx.timestamp).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {tx.type}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-900 dark:text-white font-medium">
                          {tx.description}
                        </div>
                        {tx.targetAccountNumber && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                            {tx.accountNumber} → {tx.targetAccountNumber}
                          </div>
                        )}
                        {tx.exceptionName && (
                          <div className="text-[11px] font-mono text-red-600 dark:text-red-400 mt-0.5">
                            {tx.exceptionName}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold whitespace-nowrap">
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
                        className={`py-3.5 px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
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
                      <td className="py-3.5 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectReceipt(tx)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                        >
                          <FileText className="w-3.5 h-3.5 text-blue-500" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
