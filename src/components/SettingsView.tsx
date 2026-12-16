import React, { useState } from 'react';
import { RotateCcw, Save, Sun } from 'lucide-react';
import {
  getJavaBackendUrl,
  resetDemoStore,
  setJavaBackendUrl,
} from '../services/localBankingEngine';

interface SettingsViewProps {
  onResetDemo: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  onResetDemo,
}) => {
  const [backendUrl, setBackendUrl] = useState(() => getJavaBackendUrl());
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSaveEndpoint = (e: React.FormEvent) => {
    e.preventDefault();
    setJavaBackendUrl(backendUrl.trim() || 'http://localhost:8080/api');
    setSavedMsg('Java backend URL saved.');
    setTimeout(() => setSavedMsg(null), 2500);
  };

  const handleReset = () => {
    resetDemoStore();
    onResetDemo();
    setSavedMsg('Demo accounts, transactions, and notifications restored to initial sample state.');
    setTimeout(() => setSavedMsg(null), 3500);
  };

  return (
    <div className="max-w-3xl space-y-6">
      {savedMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
          {savedMsg}
        </div>
      )}

      {/* Appearance Summary */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">
            Display & Currency Preferences
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Configured in Light Mode with Indian Rupees (₹ INR) formatting across all ledgers and receipts.
          </p>
        </div>

        <div className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-2 whitespace-nowrap shrink-0">
          <Sun className="w-4 h-4 text-amber-500" />
          Light Mode · INR (₹)
        </div>
      </section>

      {/* Java Backend Endpoint */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">
            Java Backend API Connection
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            When running <span className="font-mono">java com.nexusbank.Main</span> locally, point the frontend to your local JDK HTTP server.
          </p>
        </div>

        <form onSubmit={handleSaveEndpoint} className="flex flex-col sm:flex-row gap-3">
          <input
            type="url"
            value={backendUrl}
            onChange={(e) => setBackendUrl(e.target.value)}
            className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            Save URL
          </button>
        </form>
      </section>

      {/* Simulation Reset */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">
            Reset Simulation Ledger
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Restores the 4 sample accounts, balances, transactions, and notifications in localStorage.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </button>
      </section>
    </div>
  );
};
