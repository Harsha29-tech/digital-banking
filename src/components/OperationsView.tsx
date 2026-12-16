import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import { BankAccount, Transaction } from '../types/banking';
import {
  executeDeposit,
  executeTransfer,
  executeWithdraw,
  InsufficientBalanceException,
  InvalidAccountException,
  InvalidAmountException,
  TransactionFailedException,
} from '../services/localBankingEngine';

interface OperationsViewProps {
  mode: 'deposit' | 'withdraw' | 'transfer';
  account: BankAccount;
  allAccounts: BankAccount[];
  onTransactionComplete: () => void;
  onSelectReceipt: (tx: Transaction) => void;
}

const PRESETS = [100, 250, 500, 1000, 2500];

export const OperationsView: React.FC<OperationsViewProps> = ({
  mode,
  account,
  allAccounts,
  onTransactionComplete,
  onSelectReceipt,
}) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Transaction['category']>(
    mode === 'deposit' ? 'Income' : mode === 'transfer' ? 'Transfer' : 'General'
  );
  const [targetAccount, setTargetAccount] = useState('');

  const [lastSuccess, setLastSuccess] = useState<Transaction | null>(null);
  const [exceptionAlert, setExceptionAlert] = useState<{
    name: string;
    message: string;
    cause?: string;
  } | null>(null);

  const otherAccounts = useMemo(
    () => allAccounts.filter((a) => a.accountNumber !== account.accountNumber),
    [allAccounts, account.accountNumber]
  );

  const matchedRecipient = useMemo(
    () =>
      allAccounts.find(
        (a) => a.accountNumber.toUpperCase() === targetAccount.trim().toUpperCase()
      ),
    [allAccounts, targetAccount]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLastSuccess(null);
    setExceptionAlert(null);

    const parsedAmount = Number(amount);

    try {
      if (mode === 'deposit') {
        const result = executeDeposit(account.accountNumber, parsedAmount, description, category);
        setLastSuccess(result.transaction);
        setAmount('');
        setDescription('');
        onTransactionComplete();
      } else if (mode === 'withdraw') {
        const result = executeWithdraw(account.accountNumber, parsedAmount, description, category);
        setLastSuccess(result.transaction);
        setAmount('');
        setDescription('');
        onTransactionComplete();
      } else {
        const result = executeTransfer(
          account.accountNumber,
          targetAccount,
          parsedAmount,
          description
        );
        setLastSuccess(result.transaction);
        setAmount('');
        setDescription('');
        onTransactionComplete();
      }
    } catch (err) {
      onTransactionComplete(); // Persist failed transaction & notification
      if (err instanceof TransactionFailedException) {
        setExceptionAlert({
          name: 'TransactionFailedException (Chained)',
          message: err.message,
          cause: err.causeError ? `${err.causeError.name}: ${err.causeError.message}` : undefined,
        });
      } else if (
        err instanceof InsufficientBalanceException ||
        err instanceof InvalidAmountException ||
        err instanceof InvalidAccountException
      ) {
        setExceptionAlert({
          name: err.name,
          message: err.message,
        });
      } else {
        setExceptionAlert({
          name: 'RuntimeException',
          message: err instanceof Error ? err.message : 'Unexpected transaction failure.',
        });
      }
    }
  };

  const title =
    mode === 'deposit'
      ? 'Deposit Money'
      : mode === 'withdraw'
      ? 'Withdraw Money'
      : 'Transfer Money';

  const subtitle =
    mode === 'deposit'
      ? 'Credit simulated funds to your Nexus Bank account via BankAccount.deposit().'
      : mode === 'withdraw'
      ? 'Debit funds with real-time balance verification and InsufficientBalanceException protection.'
      : 'Execute an atomic peer-to-peer transfer with InvalidAccountException and chained exception checks.';

  const Icon =
    mode === 'deposit'
      ? ArrowDownLeft
      : mode === 'withdraw'
      ? ArrowUpRight
      : ArrowLeftRight;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Form Card */}
      <div className="lg:col-span-7 bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 md:p-8">
        <div className="flex items-start gap-3.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-blue-600/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'transfer' && (
            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Receiver Account Number
              </label>
              <input
                type="text"
                value={targetAccount}
                onChange={(e) => setTargetAccount(e.target.value)}
                placeholder="e.g. NXB1001002"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />

              {targetAccount.trim() && (
                <div className="text-xs">
                  {matchedRecipient && matchedRecipient.accountNumber !== account.accountNumber ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                      Verified recipient: {matchedRecipient.customerName} ({matchedRecipient.accountTier})
                    </span>
                  ) : matchedRecipient?.accountNumber === account.accountNumber ? (
                    <span className="text-amber-600 dark:text-amber-400">
                      Self-transfer warning: triggers InvalidAccountException on submit
                    </span>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">
                      Unlisted account number (will trigger InvalidAccountException if not registered)
                    </span>
                  )}
                </div>
              )}

              {/* Quick recipient chips */}
              <div className="pt-1">
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                  Quick-select simulated recipient:
                </div>
                <div className="flex flex-wrap gap-2">
                  {otherAccounts.slice(0, 4).map((acc) => (
                    <button
                      key={acc.accountNumber}
                      type="button"
                      onClick={() => setTargetAccount(acc.accountNumber)}
                      className={`px-3 py-1.5 rounded-lg text-xs border transition-colors whitespace-nowrap ${
                        targetAccount.toUpperCase() === acc.accountNumber
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500'
                      }`}
                    >
                      {acc.customerName} · <span className="font-mono">{acc.accountNumber}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Amount (INR)
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                Available: ₹{account.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-lg font-mono tabular-nums font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600"
              required
            />
            <div className="flex flex-wrap gap-2 mt-2.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500 transition-colors"
                >
                  +₹{preset.toLocaleString('en-IN')}
                </button>
              ))}
              {mode === 'withdraw' && (
                <button
                  type="button"
                  onClick={() => setAmount(String(Math.round(account.balance + 5000)))}
                  className="px-3 py-1.5 rounded-lg text-xs bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 transition-colors"
                >
                  Test Overdraft (+₹{(account.balance + 5000).toLocaleString('en-IN')})
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Transaction['category'])}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {mode === 'deposit' ? (
                  <>
                    <option value="Income">Income / Payroll</option>
                    <option value="Education">Scholarship / Grant</option>
                    <option value="General">General Deposit</option>
                  </>
                ) : (
                  <>
                    <option value="Transfer">Peer Transfer</option>
                    <option value="Utilities">Utilities & Bills</option>
                    <option value="Education">Education & Books</option>
                    <option value="Dining">Dining & Campus</option>
                    <option value="General">General Expense</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Description / Memo
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  mode === 'deposit'
                    ? 'e.g. Monthly Allowance'
                    : mode === 'withdraw'
                    ? 'e.g. ATM Cash Withdrawal'
                    : 'e.g. Tuition Split'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <Icon className="w-4 h-4" />
            {mode === 'deposit'
              ? 'Confirm Deposit'
              : mode === 'withdraw'
              ? 'Confirm Withdrawal'
              : 'Send Simulated Transfer'}
          </button>
        </form>
      </div>

      {/* Right Status & Java OOP Feedback Panel */}
      <div className="lg:col-span-5 space-y-5">
        {lastSuccess && (
          <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-base font-bold text-emerald-900 dark:text-emerald-200">
                  Transaction Confirmed
                </h3>
                <p className="text-xs text-emerald-800 dark:text-emerald-300/90 mt-1">
                  {lastSuccess.type} of ₹
                  {lastSuccess.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}{' '}
                  processed cleanly. Notification dispatched.
                </p>
              </div>
            </div>

            <div className="text-xs font-mono space-y-1.5 pt-3 border-t border-emerald-200/70 dark:border-emerald-800/50 text-emerald-900 dark:text-emerald-200">
              <div className="flex justify-between">
                <span>Reference ID</span>
                <span>{lastSuccess.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span>Updated Balance</span>
                <span>₹{lastSuccess.balanceAfter.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectReceipt(lastSuccess)}
              className="w-full py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              View & Download Receipt
            </button>
          </div>
        )}

        {exceptionAlert && (
          <div
            role="alert"
            className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/60 rounded-2xl p-6 space-y-3"
          >
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-sm font-bold text-red-900 dark:text-red-200 font-mono">
                  {exceptionAlert.name}
                </h3>
                <p className="text-xs text-red-800 dark:text-red-300 mt-1 leading-relaxed">
                  {exceptionAlert.message}
                </p>
              </div>
            </div>
            {exceptionAlert.cause && (
              <div className="p-3 rounded-xl bg-red-100/80 dark:bg-red-950/60 text-xs font-mono text-red-900 dark:text-red-200">
                Chained Root Cause (getCause()): {exceptionAlert.cause}
              </div>
            )}
            <div className="text-[11px] text-red-700 dark:text-red-300/80 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              Balance remained protected and an alert was added to Notification Centre.
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 space-y-3">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Java OOP Safety Checks Active
          </h3>
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <li>
              <strong className="text-slate-800 dark:text-slate-200 font-mono">
                synchronized
              </strong>{' '}
              monitor locks prevent simultaneous threads from corrupting your balance.
            </li>
            <li>
              <strong className="text-slate-800 dark:text-slate-200 font-mono">
                InvalidAmountException
              </strong>{' '}
              rejects zero, negative, or non-numeric amounts before mutation.
            </li>
            <li>
              <strong className="text-slate-800 dark:text-slate-200 font-mono">
                InsufficientBalanceException
              </strong>{' '}
              blocks overdrafts and logs a warning alert.
            </li>
            <li>
              <strong className="text-slate-800 dark:text-slate-200 font-mono">
                TransactionFailedException
              </strong>{' '}
              demonstrates chained exceptions during failed transfers.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
