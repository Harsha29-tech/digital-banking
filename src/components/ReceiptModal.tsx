import React from 'react';
import { Download, Printer, X } from 'lucide-react';
import { BankAccount, Transaction } from '../types/banking';

interface ReceiptModalProps {
  transaction: Transaction | null;
  account: BankAccount;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  transaction,
  account,
  onClose,
}) => {
  if (!transaction) return null;

  const formattedDate = new Date(transaction.timestamp).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });

  const downloadTextReceipt = () => {
    const content = [
      '====================================================',
      '           NEXUS BANK - TRANSACTION RECEIPT         ',
      '   Smart Digital Banking & Notification System      ',
      '   (Educational Simulation — No Real Money)         ',
      '====================================================',
      `Transaction ID   : ${transaction.transactionId}`,
      `Date & Time      : ${formattedDate}`,
      `Customer Name    : ${account.customerName}`,
      `Customer ID      : ${account.customerId}`,
      `Source Account   : ${transaction.accountNumber}`,
      transaction.targetAccountNumber
        ? `Target Account   : ${transaction.targetAccountNumber} (${transaction.counterpartyName || 'Recipient'})`
        : null,
      `Transaction Type : ${transaction.type}`,
      `Status           : ${transaction.status}`,
      `Amount           : ₹${transaction.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `Balance After    : ₹${transaction.balanceAfter.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      `Description      : ${transaction.description}`,
      transaction.exceptionName
        ? `Java Exception   : ${transaction.exceptionName}`
        : null,
      '====================================================',
      'Verified by NexusBank Java OOP Engine',
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `NexusBank_Receipt_${transaction.transactionId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Transaction Receipt"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Transaction Receipt
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {transaction.transactionId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="text-center pb-5 border-b border-dashed border-slate-200 dark:border-slate-800">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {transaction.type} · {transaction.status}
            </div>
            <div className="font-display text-3xl font-bold font-mono tabular-nums mt-1 text-slate-900 dark:text-white">
              ₹{transaction.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {formattedDate}
            </div>
          </div>

          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Account Holder</dt>
              <dd className="font-medium text-slate-900 dark:text-white text-right">
                {account.customerName}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Account Number</dt>
              <dd className="font-mono tabular-nums text-slate-900 dark:text-white">
                {transaction.accountNumber}
              </dd>
            </div>
            {transaction.targetAccountNumber && (
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Recipient</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-white text-right">
                  {transaction.counterpartyName ? `${transaction.counterpartyName} · ` : ''}
                  {transaction.targetAccountNumber}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Description</dt>
              <dd className="text-slate-900 dark:text-white text-right max-w-[220px]">
                {transaction.description}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Balance After</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                ₹{transaction.balanceAfter.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </dd>
            </div>
            {transaction.exceptionName && (
              <div className="flex justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <dt className="text-red-600 dark:text-red-400">Exception Caught</dt>
                <dd className="font-mono text-xs text-red-600 dark:text-red-400 text-right">
                  {transaction.exceptionName}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={downloadTextReceipt}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Download Receipt
          </button>
        </div>
      </div>
    </div>
  );
};
