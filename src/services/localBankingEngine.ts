import {
  BankAccount,
  BankNotification,
  NotificationSeverity,
  Transaction,
} from '../types/banking';

const STORAGE_KEYS = {
  ACCOUNTS: 'nexus_bank_accounts_v1',
  TRANSACTIONS: 'nexus_bank_transactions_v1',
  NOTIFICATIONS: 'nexus_bank_notifications_v2',
  ACTIVE_ACCOUNT: 'nexus_bank_active_account_v1',
  THEME: 'nexus_bank_theme_v2',
  BACKEND_URL: 'nexus_bank_java_api_url_v1',
};

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// Mirror Java Module 4 Custom & Chained Exceptions in Frontend Simulation
export class InvalidAmountException extends Error {
  attemptedAmount: number;
  constructor(message: string, attemptedAmount: number) {
    super(message);
    this.name = 'InvalidAmountException';
    this.attemptedAmount = attemptedAmount;
  }
}

export class InsufficientBalanceException extends Error {
  currentBalance: number;
  requestedAmount: number;
  constructor(message: string, currentBalance: number, requestedAmount: number) {
    super(message);
    this.name = 'InsufficientBalanceException';
    this.currentBalance = currentBalance;
    this.requestedAmount = requestedAmount;
  }
}

export class InvalidAccountException extends Error {
  accountNumber: string;
  constructor(message: string, accountNumber: string) {
    super(message);
    this.name = 'InvalidAccountException';
    this.accountNumber = accountNumber;
  }
}

export class TransactionFailedException extends Error {
  transactionId: string;
  causeError?: Error;
  constructor(transactionId: string, message: string, causeError?: Error) {
    super(message);
    this.name = 'TransactionFailedException';
    this.transactionId = transactionId;
    this.causeError = causeError;
  }
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 86400 * 1000).toISOString();
}

export const SAMPLE_ACCOUNTS: BankAccount[] = [
  {
    customerId: 'CUST-1001',
    accountNumber: 'NXB1001001',
    customerName: 'Aarav Sharma',
    email: 'aarav.sharma@nexusbank.edu',
    password: 'password123',
    balance: 24850.0,
    role: 'CUSTOMER',
    accountTier: 'Nexus Premier',
    createdAt: daysAgo(120),
  },
  {
    customerId: 'CUST-1002',
    accountNumber: 'NXB1001002',
    customerName: 'Priya Nair',
    email: 'priya.nair@nexusbank.edu',
    password: 'password123',
    balance: 18420.5,
    role: 'CUSTOMER',
    accountTier: 'Nexus Premier',
    createdAt: daysAgo(95),
  },
  {
    customerId: 'CUST-1003',
    accountNumber: 'NXB1001003',
    customerName: 'Rohan Verma',
    email: 'rohan.verma@nexusbank.edu',
    password: 'password123',
    balance: 9150.75,
    role: 'CUSTOMER',
    accountTier: 'Nexus Student',
    createdAt: daysAgo(45),
  },
  {
    customerId: 'ADMIN-001',
    accountNumber: 'NXB9000001',
    customerName: 'Ananya Iyer',
    email: 'admin@nexusbank.edu',
    password: 'admin123',
    balance: 142500.0,
    role: 'ADMIN',
    accountTier: 'Nexus Reserve',
    createdAt: daysAgo(365),
  },
];

export const SAMPLE_TRANSACTIONS: Transaction[] = [
  {
    transactionId: 'TXN-9482A1',
    accountNumber: 'NXB1001001',
    amount: 6500.0,
    type: 'DEPOSIT',
    status: 'COMPLETED',
    category: 'Income',
    description: 'Engineering Internship Stipend',
    timestamp: daysAgo(11),
    balanceAfter: 21420.0,
  },
  {
    transactionId: 'TXN-9483B4',
    accountNumber: 'NXB1001001',
    amount: 420.0,
    type: 'WITHDRAWAL',
    status: 'COMPLETED',
    category: 'Education',
    description: 'Campus Lab & Cloud Textbooks',
    timestamp: daysAgo(9),
    balanceAfter: 21000.0,
  },
  {
    transactionId: 'TXN-9487C9',
    accountNumber: 'NXB1001001',
    targetAccountNumber: 'NXB1001002',
    counterpartyName: 'Priya Nair',
    amount: 1250.0,
    type: 'TRANSFER',
    status: 'COMPLETED',
    category: 'Transfer',
    description: 'Shared Hackathon Hardware Split',
    timestamp: daysAgo(7),
    balanceAfter: 19750.0,
  },
  {
    transactionId: 'TXN-9491D2',
    accountNumber: 'NXB1001001',
    amount: 7200.0,
    type: 'DEPOSIT',
    status: 'COMPLETED',
    category: 'Income',
    description: 'Research Grant Disbursement',
    timestamp: daysAgo(5),
    balanceAfter: 26950.0,
  },
  {
    transactionId: 'TXN-9495E7',
    accountNumber: 'NXB1001001',
    amount: 850.0,
    type: 'WITHDRAWAL',
    status: 'COMPLETED',
    category: 'Utilities',
    description: 'Fiber Internet & Apartment Utilities',
    timestamp: daysAgo(3),
    balanceAfter: 26100.0,
  },
  {
    transactionId: 'TXN-9501F8',
    accountNumber: 'NXB1001001',
    targetAccountNumber: 'NXB1001003',
    counterpartyName: 'Rohan Verma',
    amount: 1250.0,
    type: 'TRANSFER',
    status: 'COMPLETED',
    category: 'Transfer',
    description: 'Project Team Equipment Reimbursement',
    timestamp: hoursAgo(18),
    balanceAfter: 24850.0,
  },
  {
    transactionId: 'TXN-9502G1',
    accountNumber: 'NXB1001002',
    amount: 3200.0,
    type: 'DEPOSIT',
    status: 'COMPLETED',
    category: 'Income',
    description: 'Quarterly Design Consultancy',
    timestamp: daysAgo(4),
    balanceAfter: 18420.5,
  },
  {
    transactionId: 'TXN-9504H3',
    accountNumber: 'NXB1001003',
    amount: 340.0,
    type: 'WITHDRAWAL',
    status: 'COMPLETED',
    category: 'Dining',
    description: 'University Cafeteria & Dining Plan',
    timestamp: daysAgo(2),
    balanceAfter: 9150.75,
  },
];

export const SAMPLE_NOTIFICATIONS: BankNotification[] = [
  {
    id: 'NTF-1001',
    accountNumber: 'NXB1001001',
    title: 'Money Transfer Completed',
    message: 'Transferred ₹1,250.00 to Rohan Verma (NXB1001003). Reference: TXN-9501F8.',
    severity: 'SUCCESS',
    timestamp: hoursAgo(18),
    read: false,
    transactionId: 'TXN-9501F8',
  },
  {
    id: 'NTF-1002',
    accountNumber: 'NXB1001001',
    title: 'Deposit Successful',
    message: 'Credited ₹7,200.00 from Research Grant Disbursement into NXB1001001.',
    severity: 'SUCCESS',
    timestamp: daysAgo(5),
    read: true,
    transactionId: 'TXN-9491D2',
  },
  {
    id: 'NTF-1003',
    accountNumber: 'NXB1001001',
    title: 'Withdrawal Successful',
    message: 'Debited ₹850.00 for Fiber Internet & Apartment Utilities.',
    severity: 'INFO',
    timestamp: daysAgo(3),
    read: true,
    transactionId: 'TXN-9495E7',
  },
];

function generateId(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${suffix}`;
}

export function initializeStoreIfNeeded(): void {
  if (!localStorage.getItem(STORAGE_KEYS.ACCOUNTS)) {
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(SAMPLE_ACCOUNTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(SAMPLE_TRANSACTIONS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(SAMPLE_NOTIFICATIONS));
  }
}

export function resetDemoStore(): void {
  localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(SAMPLE_ACCOUNTS));
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(SAMPLE_TRANSACTIONS));
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(SAMPLE_NOTIFICATIONS));
}

export function getAccounts(): BankAccount[] {
  initializeStoreIfNeeded();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    return raw ? (JSON.parse(raw) as BankAccount[]) : SAMPLE_ACCOUNTS;
  } catch {
    return SAMPLE_ACCOUNTS;
  }
}

export function saveAccounts(accounts: BankAccount[]): void {
  localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
}

export function getTransactions(): Transaction[] {
  initializeStoreIfNeeded();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return raw ? (JSON.parse(raw) as Transaction[]) : SAMPLE_TRANSACTIONS;
  } catch {
    return SAMPLE_TRANSACTIONS;
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
}

export function getNotifications(): BankNotification[] {
  initializeStoreIfNeeded();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return raw ? (JSON.parse(raw) as BankNotification[]) : SAMPLE_NOTIFICATIONS;
  } catch {
    return SAMPLE_NOTIFICATIONS;
  }
}

export function saveNotifications(notifications: BankNotification[]): void {
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
}

export function getActiveAccountNumber(): string | null {
  return localStorage.getItem(STORAGE_KEYS.ACTIVE_ACCOUNT);
}

export function setActiveAccountNumber(accountNumber: string | null): void {
  if (accountNumber) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ACCOUNT, accountNumber);
  } else {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_ACCOUNT);
  }
}

export function getStoredTheme(): 'dark' | 'light' {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME);
  return saved === 'dark' ? 'dark' : 'light';
}

export function setStoredTheme(theme: 'dark' | 'light'): void {
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

export function getJavaBackendUrl(): string {
  return localStorage.getItem(STORAGE_KEYS.BACKEND_URL) || 'http://localhost:8080/api';
}

export function setJavaBackendUrl(url: string): void {
  localStorage.setItem(STORAGE_KEYS.BACKEND_URL, url);
}

export function pushNotification(
  accountNumber: string,
  title: string,
  message: string,
  severity: NotificationSeverity,
  transactionId?: string
): BankNotification {
  const all = getNotifications();
  const next: BankNotification = {
    id: generateId('NTF'),
    accountNumber,
    title,
    message,
    severity,
    timestamp: new Date().toISOString(),
    read: false,
    transactionId,
  };
  saveNotifications([next, ...all]);
  return next;
}

export function authenticateUser(identifier: string, password: string): BankAccount {
  const accounts = getAccounts();
  const clean = identifier.trim().toLowerCase();
  const match = accounts.find(
    (a) =>
      a.accountNumber.toLowerCase() === clean ||
      a.customerId.toLowerCase() === clean ||
      a.email.toLowerCase() === clean
  );
  if (!match) {
    throw new InvalidAccountException('No simulated account matches those credentials.', identifier);
  }
  if (match.password !== password) {
    throw new Error('Incorrect password. Try "password123" for demo accounts.');
  }
  setActiveAccountNumber(match.accountNumber);
  return match;
}

export function registerAccount(input: {
  customerId: string;
  customerName: string;
  email: string;
  password: string;
  accountNumber: string;
  initialDeposit?: number;
}): BankAccount {
  const accounts = getAccounts();
  const cleanAcc = input.accountNumber.trim().toUpperCase();
  const cleanEmail = input.email.trim().toLowerCase();

  if (accounts.some((a) => a.accountNumber.toUpperCase() === cleanAcc)) {
    throw new InvalidAccountException('Account number already exists in Nexus Bank.', cleanAcc);
  }
  if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email address already exists.');
  }

  const startingBalance = Math.max(0, Number(input.initialDeposit ?? 1000));
  const created: BankAccount = {
    customerId: input.customerId.trim().toUpperCase(),
    accountNumber: cleanAcc,
    customerName: input.customerName.trim(),
    email: cleanEmail,
    password: input.password,
    balance: startingBalance,
    role: 'CUSTOMER',
    accountTier: 'Nexus Premier',
    createdAt: new Date().toISOString(),
  };

  saveAccounts([...accounts, created]);

  if (startingBalance > 0) {
    const tx: Transaction = {
      transactionId: generateId('TXN'),
      accountNumber: created.accountNumber,
      amount: startingBalance,
      type: 'DEPOSIT',
      status: 'COMPLETED',
      category: 'Income',
      description: 'Opening Account Deposit',
      timestamp: new Date().toISOString(),
      balanceAfter: startingBalance,
    };
    saveTransactions([tx, ...getTransactions()]);
    pushNotification(
      created.accountNumber,
      'Account Activated & Funded',
      `Welcome ${created.customerName}. Opening deposit of ${formatINR(startingBalance)} credited.`,
      'SUCCESS',
      tx.transactionId
    );
  }

  setActiveAccountNumber(created.accountNumber);
  return created;
}

export function executeDeposit(
  accountNumber: string,
  amountInput: number,
  description: string,
  category: Transaction['category'] = 'Income'
): { account: BankAccount; transaction: Transaction; notification: BankNotification } {
  const accounts = getAccounts();
  const idx = accounts.findIndex((a) => a.accountNumber === accountNumber);
  if (idx === -1) {
    throw new InvalidAccountException('Source account not found.', accountNumber);
  }

  if (!Number.isFinite(amountInput) || amountInput <= 0) {
    const failedTx: Transaction = {
      transactionId: generateId('TXN'),
      accountNumber,
      amount: Number.isFinite(amountInput) ? amountInput : 0,
      type: 'DEPOSIT',
      status: 'FAILED',
      category,
      description: description || 'Invalid deposit attempt',
      timestamp: new Date().toISOString(),
      balanceAfter: accounts[idx].balance,
      exceptionName: 'InvalidAmountException',
    };
    saveTransactions([failedTx, ...getTransactions()]);
    pushNotification(
      accountNumber,
      'Failed Transaction Alert',
      'Deposit rejected: InvalidAmountException (amount must be greater than ₹0.00).',
      'ERROR',
      failedTx.transactionId
    );
    throw new InvalidAmountException('Deposit amount must be greater than zero.', amountInput);
  }

  if (amountInput > 1_000_000) {
    throw new InvalidAmountException('Simulated deposit limit is ₹10,00,000.00 per transaction.', amountInput);
  }

  const updatedBalance = Number((accounts[idx].balance + amountInput).toFixed(2));
  accounts[idx] = { ...accounts[idx], balance: updatedBalance };
  saveAccounts(accounts);

  const tx: Transaction = {
    transactionId: generateId('TXN'),
    accountNumber,
    amount: Number(amountInput.toFixed(2)),
    type: 'DEPOSIT',
    status: 'COMPLETED',
    category,
    description: description.trim() || 'Direct Cash Deposit',
    timestamp: new Date().toISOString(),
    balanceAfter: updatedBalance,
  };
  saveTransactions([tx, ...getTransactions()]);

  const notification = pushNotification(
    accountNumber,
    'Deposit Successful',
    `Credited ${formatINR(tx.amount)} to ${accountNumber}. Reference: ${tx.transactionId}.`,
    'SUCCESS',
    tx.transactionId
  );

  return { account: accounts[idx], transaction: tx, notification };
}

export function executeWithdraw(
  accountNumber: string,
  amountInput: number,
  description: string,
  category: Transaction['category'] = 'General'
): { account: BankAccount; transaction: Transaction; notification: BankNotification } {
  const accounts = getAccounts();
  const idx = accounts.findIndex((a) => a.accountNumber === accountNumber);
  if (idx === -1) {
    throw new InvalidAccountException('Source account not found.', accountNumber);
  }

  const currentBalance = accounts[idx].balance;

  if (!Number.isFinite(amountInput) || amountInput <= 0) {
    const failedTx: Transaction = {
      transactionId: generateId('TXN'),
      accountNumber,
      amount: 0,
      type: 'WITHDRAWAL',
      status: 'FAILED',
      category,
      description: description || 'Invalid withdrawal amount',
      timestamp: new Date().toISOString(),
      balanceAfter: currentBalance,
      exceptionName: 'InvalidAmountException',
    };
    saveTransactions([failedTx, ...getTransactions()]);
    pushNotification(
      accountNumber,
      'Failed Transaction Alert',
      'Withdrawal rejected: InvalidAmountException (amount must be positive).',
      'ERROR',
      failedTx.transactionId
    );
    throw new InvalidAmountException('Withdrawal amount must be greater than zero.', amountInput);
  }

  if (amountInput > currentBalance) {
    const failedTx: Transaction = {
      transactionId: generateId('TXN'),
      accountNumber,
      amount: Number(amountInput.toFixed(2)),
      type: 'WITHDRAWAL',
      status: 'FAILED',
      category,
      description: description.trim() || 'Blocked Overdraft Withdrawal',
      timestamp: new Date().toISOString(),
      balanceAfter: currentBalance,
      exceptionName: 'InsufficientBalanceException',
    };
    saveTransactions([failedTx, ...getTransactions()]);
    pushNotification(
      accountNumber,
      'Insufficient Balance Warning',
      `Withdrawal of ${formatINR(amountInput)} blocked. Available balance is ${formatINR(currentBalance)}.`,
      'WARNING',
      failedTx.transactionId
    );
    throw new InsufficientBalanceException(
      `Insufficient funds. Available balance is ${formatINR(currentBalance)}, requested ${formatINR(amountInput)}.`,
      currentBalance,
      amountInput
    );
  }

  const updatedBalance = Number((currentBalance - amountInput).toFixed(2));
  accounts[idx] = { ...accounts[idx], balance: updatedBalance };
  saveAccounts(accounts);

  const tx: Transaction = {
    transactionId: generateId('TXN'),
    accountNumber,
    amount: Number(amountInput.toFixed(2)),
    type: 'WITHDRAWAL',
    status: 'COMPLETED',
    category,
    description: description.trim() || 'Account Withdrawal',
    timestamp: new Date().toISOString(),
    balanceAfter: updatedBalance,
  };
  saveTransactions([tx, ...getTransactions()]);

  const notification = pushNotification(
    accountNumber,
    'Withdrawal Successful',
    `Debited ${formatINR(tx.amount)} from ${accountNumber}. Remaining balance: ${formatINR(updatedBalance)}.`,
    'SUCCESS',
    tx.transactionId
  );

  return { account: accounts[idx], transaction: tx, notification };
}

export function executeTransfer(
  fromAccountNumber: string,
  toAccountNumber: string,
  amountInput: number,
  description: string
): {
  sender: BankAccount;
  recipient: BankAccount;
  transaction: Transaction;
  notification: BankNotification;
} {
  const accounts = getAccounts();
  const cleanTarget = toAccountNumber.trim().toUpperCase();
  const senderIdx = accounts.findIndex((a) => a.accountNumber === fromAccountNumber);
  if (senderIdx === -1) {
    throw new InvalidAccountException('Sender account does not exist.', fromAccountNumber);
  }

  if (cleanTarget === fromAccountNumber) {
    const failedTx: Transaction = {
      transactionId: generateId('TXN'),
      accountNumber: fromAccountNumber,
      targetAccountNumber: cleanTarget,
      amount: Number.isFinite(amountInput) ? amountInput : 0,
      type: 'TRANSFER',
      status: 'FAILED',
      category: 'Transfer',
      description: 'Self-transfer blocked',
      timestamp: new Date().toISOString(),
      balanceAfter: accounts[senderIdx].balance,
      exceptionName: 'InvalidAccountException',
    };
    saveTransactions([failedTx, ...getTransactions()]);
    pushNotification(
      fromAccountNumber,
      'Failed Transaction Alert',
      'Transfer aborted: Cannot transfer funds to the same account (InvalidAccountException).',
      'ERROR',
      failedTx.transactionId
    );
    throw new InvalidAccountException('Cannot transfer money to the same account.', cleanTarget);
  }

  const recipientIdx = accounts.findIndex((a) => a.accountNumber.toUpperCase() === cleanTarget);
  if (recipientIdx === -1) {
    const failedTx: Transaction = {
      transactionId: generateId('TXN'),
      accountNumber: fromAccountNumber,
      targetAccountNumber: cleanTarget,
      amount: Number.isFinite(amountInput) ? amountInput : 0,
      type: 'TRANSFER',
      status: 'FAILED',
      category: 'Transfer',
      description: `Unknown account ${cleanTarget}`,
      timestamp: new Date().toISOString(),
      balanceAfter: accounts[senderIdx].balance,
      exceptionName: 'InvalidAccountException',
    };
    saveTransactions([failedTx, ...getTransactions()]);
    pushNotification(
      fromAccountNumber,
      'Failed Transaction Alert',
      `Transfer aborted: Receiver account ${cleanTarget} not found (InvalidAccountException).`,
      'ERROR',
      failedTx.transactionId
    );
    throw new InvalidAccountException(`Receiver account ${cleanTarget} was not found.`, cleanTarget);
  }

  const txId = generateId('TXN');
  const senderBalance = accounts[senderIdx].balance;

  if (!Number.isFinite(amountInput) || amountInput <= 0) {
    const rootCause = new InvalidAmountException('Transfer amount must be positive.', amountInput);
    const chained = new TransactionFailedException(txId, `Transfer failed: ${rootCause.message}`, rootCause);
    const failedTx: Transaction = {
      transactionId: txId,
      accountNumber: fromAccountNumber,
      targetAccountNumber: cleanTarget,
      amount: 0,
      type: 'TRANSFER',
      status: 'FAILED',
      category: 'Transfer',
      description: 'Invalid transfer amount',
      timestamp: new Date().toISOString(),
      balanceAfter: senderBalance,
      exceptionName: 'TransactionFailedException -> InvalidAmountException',
    };
    saveTransactions([failedTx, ...getTransactions()]);
    pushNotification(
      fromAccountNumber,
      'Failed Transaction Alert',
      'Transfer failed: TransactionFailedException caused by InvalidAmountException.',
      'ERROR',
      txId
    );
    throw chained;
  }

  if (amountInput > senderBalance) {
    const rootCause = new InsufficientBalanceException(
      `Insufficient balance for transfer. Available: ${formatINR(senderBalance)}.`,
      senderBalance,
      amountInput
    );
    const chained = new TransactionFailedException(txId, `Transfer aborted: ${rootCause.message}`, rootCause);
    const failedTx: Transaction = {
      transactionId: txId,
      accountNumber: fromAccountNumber,
      targetAccountNumber: cleanTarget,
      counterpartyName: accounts[recipientIdx].customerName,
      amount: Number(amountInput.toFixed(2)),
      type: 'TRANSFER',
      status: 'FAILED',
      category: 'Transfer',
      description: description.trim() || `Failed transfer to ${accounts[recipientIdx].customerName}`,
      timestamp: new Date().toISOString(),
      balanceAfter: senderBalance,
      exceptionName: 'TransactionFailedException -> InsufficientBalanceException',
    };
    saveTransactions([failedTx, ...getTransactions()]);
    pushNotification(
      fromAccountNumber,
      'Insufficient Balance Warning',
      `Transfer of ${formatINR(amountInput)} to ${accounts[recipientIdx].customerName} failed due to insufficient balance.`,
      'WARNING',
      txId
    );
    throw chained;
  }

  // Atomic balance update
  const newSenderBal = Number((senderBalance - amountInput).toFixed(2));
  const newRecipientBal = Number((accounts[recipientIdx].balance + amountInput).toFixed(2));

  accounts[senderIdx] = { ...accounts[senderIdx], balance: newSenderBal };
  accounts[recipientIdx] = { ...accounts[recipientIdx], balance: newRecipientBal };
  saveAccounts(accounts);

  const tx: Transaction = {
    transactionId: txId,
    accountNumber: fromAccountNumber,
    targetAccountNumber: accounts[recipientIdx].accountNumber,
    counterpartyName: accounts[recipientIdx].customerName,
    amount: Number(amountInput.toFixed(2)),
    type: 'TRANSFER',
    status: 'COMPLETED',
    category: 'Transfer',
    description: description.trim() || `Transfer to ${accounts[recipientIdx].customerName}`,
    timestamp: new Date().toISOString(),
    balanceAfter: newSenderBal,
  };
  saveTransactions([tx, ...getTransactions()]);

  const notification = pushNotification(
    fromAccountNumber,
    'Money Transfer Completed',
    `Transferred ${formatINR(tx.amount)} to ${accounts[recipientIdx].customerName} (${accounts[recipientIdx].accountNumber}).`,
    'SUCCESS',
    txId
  );

  // Also notify recipient account
  pushNotification(
    accounts[recipientIdx].accountNumber,
    'Incoming Transfer Received',
    `Received ${formatINR(tx.amount)} from ${accounts[senderIdx].customerName} (${fromAccountNumber}).`,
    'SUCCESS',
    txId
  );

  return {
    sender: accounts[senderIdx],
    recipient: accounts[recipientIdx],
    transaction: tx,
    notification,
  };
}
