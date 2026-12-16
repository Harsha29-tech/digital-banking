import React, { useState } from 'react';
import { CreditCard, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { BankAccount, Transaction } from '../types/banking';

interface AccountProfileViewProps {
  account: BankAccount;
  transactions: Transaction[];
}

export const AccountProfileView: React.FC<AccountProfileViewProps> = ({
  account,
  transactions,
}) => {
  const [revealNumber, setRevealNumber] = useState(false);

  const accountTx = transactions.filter(
    (t) =>
      t.accountNumber === account.accountNumber ||
      t.targetAccountNumber === account.accountNumber
  );

  const maskedAccount = revealNumber
    ? account.accountNumber
    : `•••• ••${account.accountNumber.slice(-4)}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Customer Profile Details */}
      <div className="lg:col-span-7 bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 md:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-200 dark:border-slate-800/80">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
            <img
              src="/src/assets/images/avatar_customer_profile_1797056088176.jpg"
              alt={account.customerName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {account.customerName}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {account.email} · {account.accountTier}
            </p>
            <p className="text-xs font-mono text-blue-600 dark:text-blue-400 mt-1.5">
              Customer ID: {account.customerId} · Role: {account.role}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Account Number</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <span>{maskedAccount}</span>
              <button
                type="button"
                onClick={() => setRevealNumber((v) => !v)}
                aria-label={revealNumber ? 'Mask account number' : 'Reveal account number'}
                className="text-slate-400 hover:text-blue-500 transition-colors"
              >
                {revealNumber ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </dd>
          </div>

          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Current Balance</dt>
            <dd className="mt-1 font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              ₹{account.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Account Opened</dt>
            <dd className="mt-1 text-slate-900 dark:text-white">
              {new Date(account.createdAt).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Total Ledger Entries</dt>
            <dd className="mt-1 font-mono tabular-nums text-slate-900 dark:text-white">
              {accountTx.length} transactions
            </dd>
          </div>
        </dl>
      </div>

      {/* Virtual Nexus Bank Card */}
      <div className="lg:col-span-5 space-y-5">
        <div className="rounded-2xl bg-gradient-to-br from-[#0F1E3D] via-[#173066] to-[#1D4ED8] text-white p-6 md:p-7 shadow-lg border border-white/10 flex flex-col justify-between min-h-[210px]">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold tracking-wider text-sm">NEXUS BANK</span>
            <CreditCard className="w-6 h-6 text-blue-200" />
          </div>

          <div className="my-6">
            <div className="text-[11px] uppercase tracking-wider text-blue-200/80">
              Virtual Simulation Account
            </div>
            <div className="font-mono text-xl tracking-widest mt-1 tabular-nums">
              {revealNumber ? account.accountNumber : `•••• •••• ${account.accountNumber.slice(-4)}`}
            </div>
          </div>

          <div className="flex items-end justify-between text-xs">
            <div>
              <div className="text-[10px] uppercase text-blue-200/70">Cardholder</div>
              <div className="font-semibold mt-0.5">{account.customerName}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase text-blue-200/70">Tier</div>
              <div className="font-semibold mt-0.5">{account.accountTier}</div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            This virtual profile mirrors the <span className="font-mono text-slate-800 dark:text-slate-200">BankAccount</span> Java
            class attributes (`customerId`, `accountNumber`, `customerName`, `email`, `balance`).
          </div>
        </div>
      </div>
    </div>
  );
};
