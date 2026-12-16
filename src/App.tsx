import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Bell,
  Building2,
  Cpu,
  History,
  LayoutDashboard,
  Menu,
  Settings,
  User,
  X,
} from 'lucide-react';
import {
  BankAccount,
  BankNotification,
  NavSection,
  Transaction,
} from './types/banking';
import {
  getAccounts,
  getActiveAccountNumber,
  getNotifications,
  getTransactions,
  initializeStoreIfNeeded,
  saveNotifications,
  setActiveAccountNumber,
  setStoredTheme,
} from './services/localBankingEngine';
import { DashboardView } from './components/DashboardView';
import { OperationsView } from './components/OperationsView';
import { TransactionsView } from './components/TransactionsView';
import { NotificationsView } from './components/NotificationsView';
import { AccountProfileView } from './components/AccountProfileView';
import { AdminJavaLabView } from './components/AdminJavaLabView';
import { SettingsView } from './components/SettingsView';
import { ReceiptModal } from './components/ReceiptModal';

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'account', label: 'My Account', icon: User },
  { id: 'deposit', label: 'Deposit', icon: ArrowDownLeft },
  { id: 'withdraw', label: 'Withdraw', icon: ArrowUpRight },
  { id: 'transfer', label: 'Transfer', icon: ArrowLeftRight },
  { id: 'transactions', label: 'Transactions', icon: History },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'admin-lab', label: 'Admin & Java Lab', icon: Cpu },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [notifications, setNotifications] = useState<BankNotification[]>([]);
  const [activeAccountNum, setActiveAccountNum] = useState<string>('NXB1001001');

  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<Transaction | null>(null);

  const syncFromStore = useCallback(() => {
    initializeStoreIfNeeded();
    const loadedAccounts = getAccounts();
    setAccounts(loadedAccounts);
    setTransactions(getTransactions());
    setNotifications(getNotifications());
    const storedActive = getActiveAccountNumber();
    if (storedActive && loadedAccounts.some((a) => a.accountNumber === storedActive)) {
      setActiveAccountNum(storedActive);
    } else if (loadedAccounts.length > 0) {
      const defaultAcc = loadedAccounts[0].accountNumber;
      setActiveAccountNumber(defaultAcc);
      setActiveAccountNum(defaultAcc);
    }
  }, []);

  useEffect(() => {
    syncFromStore();
  }, [syncFromStore]);

  // Keep application strictly in light mode
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    setStoredTheme('light');
  }, []);

  const activeAccount = useMemo(
    () => accounts.find((a) => a.accountNumber === activeAccountNum) || accounts[0] || null,
    [accounts, activeAccountNum]
  );

  const accountNotifications = useMemo(() => {
    if (!activeAccount) return [];
    return notifications.filter((n) => n.accountNumber === activeAccount.accountNumber);
  }, [notifications, activeAccount]);

  const unreadCount = useMemo(
    () => accountNotifications.filter((n) => !n.read).length,
    [accountNotifications]
  );

  const handleSwitchAccount = (accountNumber: string) => {
    setActiveAccountNumber(accountNumber);
    setActiveAccountNum(accountNumber);
    setSelectedReceipt(null);
  };

  const handleMarkNotificationRead = (id: string) => {
    const next = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    saveNotifications(next);
    setNotifications(next);
  };

  const handleMarkAllRead = () => {
    if (!activeAccount) return;
    const next = notifications.map((n) =>
      n.accountNumber === activeAccount.accountNumber ? { ...n, read: true } : n
    );
    saveNotifications(next);
    setNotifications(next);
  };

  const handleClearNotifications = () => {
    if (!activeAccount) return;
    const next = notifications.filter((n) => n.accountNumber !== activeAccount.accountNumber);
    saveNotifications(next);
    setNotifications(next);
  };

  if (!activeAccount) {
    return null;
  }

  const currentNavLabel = NAV_ITEMS.find((n) => n.id === activeNav)?.label || 'Dashboard';

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Building2 className="w-4 h-4" />
            </div>
            <span className="font-display text-base font-bold tracking-tight text-slate-900">
              NEXUS BANK
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation drawer"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'notifications' && unreadCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 text-[11px] font-mono tabular-nums rounded-md ${
                      active ? 'bg-white/20 text-white' : 'bg-blue-600/15 text-blue-600'
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Direct Simulated Account Selector (no sign-in required) */}
      <div className="pt-4 border-t border-slate-200 space-y-2">
        <label
          htmlFor="active-account-switch"
          className="block px-1 text-[11px] font-medium text-slate-500"
        >
          Simulated Account
        </label>
        <select
          id="active-account-switch"
          value={activeAccount.accountNumber}
          onChange={(e) => handleSwitchAccount(e.target.value)}
          className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          {accounts.map((acc) => (
            <option key={acc.accountNumber} value={acc.accountNumber}>
              {acc.customerName} ({acc.accountNumber})
            </option>
          ))}
        </select>
        <div className="px-1 text-[11px] font-mono text-slate-500">
          {activeAccount.customerId} · {activeAccount.accountTier}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 bg-white sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[80vw] bg-white border-r border-slate-200 h-full z-10">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb Title — Quick Action */}
        <header className="h-16 border-b border-slate-200 bg-white/85 backdrop-blur-md sticky top-0 z-30 px-4 md:px-8 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-500 hidden sm:inline">Nexus Bank</span>
              <span className="text-slate-400 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-semibold text-slate-900 truncate">
                {currentNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveNav('transfer')}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Quick Transfer
            </button>
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeNav}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              {activeNav === 'dashboard' && (
                <DashboardView
                  account={activeAccount}
                  transactions={transactions}
                  notifications={accountNotifications}
                  onNavigate={setActiveNav}
                  onSelectReceipt={setSelectedReceipt}
                />
              )}

              {activeNav === 'account' && (
                <AccountProfileView
                  account={activeAccount}
                  transactions={transactions}
                />
              )}

              {(activeNav === 'deposit' || activeNav === 'withdraw' || activeNav === 'transfer') && (
                <OperationsView
                  key={activeNav}
                  mode={activeNav}
                  account={activeAccount}
                  allAccounts={accounts}
                  onTransactionComplete={syncFromStore}
                  onSelectReceipt={setSelectedReceipt}
                />
              )}

              {activeNav === 'transactions' && (
                <TransactionsView
                  account={activeAccount}
                  transactions={transactions}
                  onSelectReceipt={setSelectedReceipt}
                />
              )}

              {activeNav === 'notifications' && (
                <NotificationsView
                  notifications={accountNotifications}
                  onMarkRead={handleMarkNotificationRead}
                  onMarkAllRead={handleMarkAllRead}
                  onClearAll={handleClearNotifications}
                />
              )}

              {activeNav === 'admin-lab' && (
                <AdminJavaLabView
                  activeAccount={activeAccount}
                  allAccounts={accounts}
                  allTransactions={transactions}
                  onDataMutated={syncFromStore}
                />
              )}

              {activeNav === 'settings' && (
                <SettingsView
                  onResetDemo={syncFromStore}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Receipt Modal */}
      <ReceiptModal
        transaction={selectedReceipt}
        account={activeAccount}
        onClose={() => setSelectedReceipt(null)}
      />
    </div>
  );
}
