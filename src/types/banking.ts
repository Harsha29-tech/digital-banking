export type AccountRole = 'CUSTOMER' | 'ADMIN';

export interface BankAccount {
  customerId: string;
  accountNumber: string;
  customerName: string;
  email: string;
  password: string;
  balance: number;
  role: AccountRole;
  accountTier: 'Nexus Premier' | 'Nexus Student' | 'Nexus Reserve';
  createdAt: string;
}

export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER';
export type TransactionStatus = 'COMPLETED' | 'FAILED';

export interface Transaction {
  transactionId: string;
  accountNumber: string;
  targetAccountNumber?: string | null;
  counterpartyName?: string;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
  category: 'Income' | 'Transfer' | 'Utilities' | 'Dining' | 'Education' | 'General';
  description: string;
  timestamp: string;
  balanceAfter: number;
  exceptionName?: string;
}

export type NotificationSeverity = 'SUCCESS' | 'WARNING' | 'ERROR' | 'INFO';

export interface BankNotification {
  id: string;
  accountNumber: string;
  title: string;
  message: string;
  severity: NotificationSeverity;
  timestamp: string;
  read: boolean;
  transactionId?: string;
}

export type NavSection =
  | 'dashboard'
  | 'account'
  | 'deposit'
  | 'withdraw'
  | 'transfer'
  | 'transactions'
  | 'notifications'
  | 'admin-lab'
  | 'settings';

export type JavaThreadState = 'NEW' | 'RUNNABLE' | 'BLOCKED' | 'TIMED_WAITING' | 'TERMINATED';

export interface SimulatedThreadRecord {
  id: string;
  threadName: string;
  priority: number;
  priorityLabel: 'MIN_PRIORITY (1)' | 'NORM_PRIORITY (5)' | 'MAX_PRIORITY (10)';
  operation: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER';
  amount: number;
  targetAccountNumber?: string;
  state: JavaThreadState;
  isAlive: boolean;
  joined: boolean;
  synchronizedLock: boolean;
  outcome: 'PENDING' | 'COMPLETED' | 'EXCEPTION';
  exceptionTrace?: string;
  logLines: string[];
}
