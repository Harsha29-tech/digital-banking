import React, { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Cpu,
  Lock,
  Play,
  Server,
  ShieldAlert,
  Unlock,
  Users,
} from 'lucide-react';
import {
  BankAccount,
  SimulatedThreadRecord,
  Transaction,
} from '../types/banking';
import { JAVA_SOURCE_FILES } from '../data/javaSourceBundle';
import {
  executeDeposit,
  executeTransfer,
  executeWithdraw,
  getJavaBackendUrl,
} from '../services/localBankingEngine';

interface AdminJavaLabViewProps {
  activeAccount: BankAccount;
  allAccounts: BankAccount[];
  allTransactions: Transaction[];
  onDataMutated: () => void;
}

export const AdminJavaLabView: React.FC<AdminJavaLabViewProps> = ({
  activeAccount,
  allAccounts,
  allTransactions,
  onDataMutated,
}) => {
  const [activeTab, setActiveTab] = useState<'threads' | 'admin' | 'source'>('threads');
  const [useSynchronized, setUseSynchronized] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [threads, setThreads] = useState<SimulatedThreadRecord[]>([]);
  const [mainThreadLog, setMainThreadLog] = useState<string[]>([]);

  const [selectedSourceIdx, setSelectedSourceIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const [javaHealthStatus, setJavaHealthStatus] = useState<string | null>(null);

  const totalBankLiquidity = allAccounts.reduce((sum, a) => sum + a.balance, 0);
  const completedCount = allTransactions.filter((t) => t.status === 'COMPLETED').length;
  const failedCount = allTransactions.filter((t) => t.status === 'FAILED').length;

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const runMultithreadedDemo = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setMainThreadLog([
      `[main | Priority=5 | State=RUNNABLE] Initializing 4 TransactionThread workers...`,
      useSynchronized
        ? '[SYNC] Synchronized monitor lock ENABLED on BankAccount instance.'
        : '[WARN] Synchronization DISABLED (simulated lock contention demonstration).',
    ]);

    const otherAccount =
      allAccounts.find((a) => a.accountNumber !== activeAccount.accountNumber) ||
      activeAccount;

    const initialWorkers: SimulatedThreadRecord[] = [
      {
        id: 't1',
        threadName: 'TxWorker-Deposit',
        priority: 10,
        priorityLabel: 'MAX_PRIORITY (10)',
        operation: 'DEPOSIT',
        amount: 750,
        state: 'NEW',
        isAlive: false,
        joined: false,
        synchronizedLock: useSynchronized,
        outcome: 'PENDING',
        logLines: ['Created Thread instance (State: NEW)'],
      },
      {
        id: 't2',
        threadName: 'TxWorker-Withdraw',
        priority: 5,
        priorityLabel: 'NORM_PRIORITY (5)',
        operation: 'WITHDRAWAL',
        amount: 320,
        state: 'NEW',
        isAlive: false,
        joined: false,
        synchronizedLock: useSynchronized,
        outcome: 'PENDING',
        logLines: ['Created Thread instance (State: NEW)'],
      },
      {
        id: 't3',
        threadName: 'TxWorker-OverdraftTest',
        priority: 1,
        priorityLabel: 'MIN_PRIORITY (1)',
        operation: 'WITHDRAWAL',
        amount: Math.round(activeAccount.balance + 25000),
        state: 'NEW',
        isAlive: false,
        joined: false,
        synchronizedLock: useSynchronized,
        outcome: 'PENDING',
        logLines: ['Created Thread instance (State: NEW)'],
      },
      {
        id: 't4',
        threadName: 'TxWorker-Transfer',
        priority: 5,
        priorityLabel: 'NORM_PRIORITY (5)',
        operation: 'TRANSFER',
        amount: 200,
        targetAccountNumber: otherAccount.accountNumber,
        state: 'NEW',
        isAlive: false,
        joined: false,
        synchronizedLock: useSynchronized,
        outcome: 'PENDING',
        logLines: ['Created Thread instance (State: NEW)'],
      },
    ];

    setThreads(initialWorkers);
    await sleep(350);

    // Phase 1: Start threads -> RUNNABLE / BLOCKED
    setThreads((prev) =>
      prev.map((t, idx) => ({
        ...t,
        state: idx === 0 ? 'RUNNABLE' : useSynchronized ? 'BLOCKED' : 'TIMED_WAITING',
        isAlive: true,
        logLines: [
          ...t.logLines,
          idx === 0
            ? 'worker.start() -> Acquired monitor lock, State: RUNNABLE, isAlive(): true'
            : useSynchronized
            ? 'worker.start() -> Waiting on synchronized(BankAccount) lock, State: BLOCKED'
            : 'worker.start() -> Running concurrently without lock, State: TIMED_WAITING',
        ],
      }))
    );

    setMainThreadLog((prev) => [
      ...prev,
      '[main] Called worker.start() on all threads. Main thread waiting via worker.join()...',
    ]);

    // Phase 2: Sequential execution simulation showing lock handoff and exception catching
    for (let i = 0; i < initialWorkers.length; i++) {
      await sleep(550);
      const worker = initialWorkers[i];
      let outcome: 'COMPLETED' | 'EXCEPTION' = 'COMPLETED';
      let exceptionTrace: string | undefined;
      let resultNote = '';

      try {
        if (worker.operation === 'DEPOSIT') {
          const res = executeDeposit(
            activeAccount.accountNumber,
            worker.amount,
            `[${worker.threadName}] Concurrent Deposit`,
            'Income'
          );
          resultNote = `Completed DEPOSIT ₹${worker.amount.toFixed(2)} -> Balance ₹${res.account.balance.toFixed(2)}`;
        } else if (worker.operation === 'WITHDRAWAL') {
          const res = executeWithdraw(
            activeAccount.accountNumber,
            worker.amount,
            `[${worker.threadName}] Concurrent Withdrawal`,
            'General'
          );
          resultNote = `Completed WITHDRAWAL ₹${worker.amount.toFixed(2)} -> Balance ₹${res.account.balance.toFixed(2)}`;
        } else {
          const res = executeTransfer(
            activeAccount.accountNumber,
            worker.targetAccountNumber || otherAccount.accountNumber,
            worker.amount,
            `[${worker.threadName}] Concurrent Transfer`
          );
          resultNote = `Completed TRANSFER ₹${worker.amount.toFixed(2)} to ${res.recipient.accountNumber}`;
        }
        onDataMutated();
      } catch (err) {
        onDataMutated();
        outcome = 'EXCEPTION';
        const errName = err instanceof Error ? err.name : 'Exception';
        const errMsg = err instanceof Error ? err.message : 'Transaction failed';
        exceptionTrace = `${errName}: ${errMsg}`;
        resultNote = `Caught ${errName} inside nested try-catch -> finally block executed.`;
      }

      setThreads((prev) =>
        prev.map((item, idx) => {
          if (idx === i) {
            return {
              ...item,
              state: 'TERMINATED',
              isAlive: false,
              joined: true,
              outcome,
              exceptionTrace,
              logLines: [...item.logLines, resultNote, 'worker.join() returned -> State: TERMINATED, isAlive(): false'],
            };
          }
          if (idx === i + 1) {
            return {
              ...item,
              state: 'RUNNABLE',
              logLines: [...item.logLines, 'Acquired BankAccount monitor -> State: RUNNABLE'],
            };
          }
          return item;
        })
      );
    }

    setMainThreadLog((prev) => [
      ...prev,
      '[main] All worker.join() calls completed. Account state remains consistent.',
    ]);
    setIsRunning(false);
  };

  const checkJavaServer = async () => {
    const url = getJavaBackendUrl().replace(/\/$/, '');
    setJavaHealthStatus('Checking...');
    try {
      const res = await fetch(`${url}/health`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as { engine?: string };
      setJavaHealthStatus(`Connected: ${json.engine || 'Java HTTP Server'}`);
    } catch {
      setJavaHealthStatus(
        'Local Java server not detected on ' + url + '. Browser localStorage simulation is active.'
      );
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(JAVA_SOURCE_FILES[selectedSourceIdx].code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in some browsers
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('threads')}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'threads'
                ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            Multithreading & Exceptions Lab
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'admin'
                ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Admin Monitoring
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('source')}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'source'
                ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Java OOP Source
          </button>
        </div>

        <button
          type="button"
          onClick={checkJavaServer}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Server className="w-3.5 h-3.5 text-blue-500" />
          Ping Java Server
        </button>
      </div>

      {javaHealthStatus && (
        <div className="px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 font-mono">
          {javaHealthStatus}
        </div>
      )}

      {activeTab === 'threads' && (
        <div className="space-y-6">
          {/* Control Panel */}
          <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Concurrent TransactionThread Simulator
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                Launches 4 concurrent worker threads against account{' '}
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {activeAccount.accountNumber}
                </span>{' '}
                demonstrating priorities, Thread.State lifecycle, isAlive(), join(), synchronized locks,
                and InsufficientBalanceException handling.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setUseSynchronized((s) => !s)}
                disabled={isRunning}
                className={`px-3.5 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  useSynchronized
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                }`}
              >
                {useSynchronized ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                synchronized: {useSynchronized ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={runMultithreadedDemo}
                disabled={isRunning}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                {isRunning ? 'Executing Threads...' : 'Run 4 Concurrent Threads'}
              </button>
            </div>
          </div>

          {/* Thread State Matrix */}
          {threads.length > 0 && (
            <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/40">
                      <th className="py-3 px-5 font-medium">Thread Name</th>
                      <th className="py-3 px-4 font-medium">Priority</th>
                      <th className="py-3 px-4 font-medium">Operation</th>
                      <th className="py-3 px-4 font-medium">Thread.State</th>
                      <th className="py-3 px-4 font-medium">isAlive()</th>
                      <th className="py-3 px-4 font-medium">join()</th>
                      <th className="py-3 px-5 font-medium">Execution Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                    {threads.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                        <td className="py-3.5 px-5 font-mono font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                          {t.threadName}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {t.priorityLabel}
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {t.operation} ₹{t.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold whitespace-nowrap">
                          <span
                            className={
                              t.state === 'RUNNABLE'
                                ? 'text-blue-600 dark:text-blue-400'
                                : t.state === 'BLOCKED'
                                ? 'text-amber-600 dark:text-amber-400'
                                : t.state === 'TERMINATED'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-500'
                            }
                          >
                            {t.state}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          {t.isAlive ? 'true' : 'false'}
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          {t.joined ? 'joined' : 'waiting'}
                        </td>
                        <td className="py-3.5 px-5">
                          {t.outcome === 'EXCEPTION' && t.exceptionTrace ? (
                            <div className="text-red-600 dark:text-red-400 font-mono flex items-start gap-1.5">
                              <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span>{t.exceptionTrace}</span>
                            </div>
                          ) : (
                            <span className="text-slate-600 dark:text-slate-300">
                              {t.logLines[t.logLines.length - 1]}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Main Thread Console Output */}
          {mainThreadLog.length > 0 && (
            <div className="bg-[#080F1E] text-slate-200 border border-slate-800 rounded-2xl p-5 font-mono text-xs space-y-1.5">
              <div className="text-slate-400 mb-2">Thread Execution Trace (Main & Worker Threads)</div>
              {mainThreadLog.map((line, i) => (
                <div key={i} className="leading-relaxed">
                  {line}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'admin' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Total Simulated Liquidity</div>
              <div className="font-display text-2xl font-bold font-mono tabular-nums mt-2 text-slate-900 dark:text-white">
                ₹{totalBankLiquidity.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Across {allAccounts.length} registered accounts
              </div>
            </div>

            <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Completed Transactions</div>
              <div className="font-display text-2xl font-bold font-mono tabular-nums mt-2 text-emerald-600 dark:text-emerald-400">
                {completedCount}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Verified atomic ledger updates
              </div>
            </div>

            <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Blocked / Caught Exceptions</div>
              <div className="font-display text-2xl font-bold font-mono tabular-nums mt-2 text-amber-600 dark:text-amber-400">
                {failedCount}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Overdrafts & invalid inputs caught safely
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800/80">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Simulated Accounts Directory
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/40">
                    <th className="py-3 px-6 font-medium">Account Number</th>
                    <th className="py-3 px-4 font-medium">Customer</th>
                    <th className="py-3 px-4 font-medium">Customer ID</th>
                    <th className="py-3 px-4 font-medium">Role</th>
                    <th className="py-3 px-6 font-medium text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
                  {allAccounts.map((acc) => (
                    <tr key={acc.accountNumber} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-6 font-mono text-xs text-slate-700 dark:text-slate-300">
                        {acc.accountNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 dark:text-white">
                          {acc.customerName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {acc.email}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                        {acc.customerId}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                        {acc.role}
                      </td>
                      <td className="py-3 px-6 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        ₹{acc.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'source' && (
        <div className="bg-white dark:bg-[#0D1629] border border-slate-200 dark:border-slate-800/80 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {JAVA_SOURCE_FILES.map((file, idx) => (
                <button
                  key={file.filename}
                  type="button"
                  onClick={() => setSelectedSourceIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                    selectedSourceIdx === idx
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {file.filename}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Code'}
            </button>
          </div>

          <div className="px-5 py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono">{JAVA_SOURCE_FILES[selectedSourceIdx].packagePath}</span>
            <span>{JAVA_SOURCE_FILES[selectedSourceIdx].conceptSummary}</span>
          </div>

          <pre className="p-5 overflow-x-auto text-xs font-mono leading-relaxed bg-[#080F1E] text-slate-200 max-h-[520px]">
            <code>{JAVA_SOURCE_FILES[selectedSourceIdx].code}</code>
          </pre>
        </div>
      )}
    </div>
  );
};
