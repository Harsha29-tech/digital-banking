package com.nexusbank.service;

import com.nexusbank.concurrency.TransactionThread;
import com.nexusbank.db.AccountDAO;
import com.nexusbank.db.DatabaseConnection;
import com.nexusbank.exceptions.InvalidAccountException;
import com.nexusbank.model.BankAccount;
import com.nexusbank.model.Transaction;

import java.sql.SQLException;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Central Banking Engine managing accounts, ledger, notifications,
 * JDBC sync (optional when MySQL is running), and multithreaded batch execution.
 */
public class NexusBankService {
    private final Map<String, BankAccount> accounts = new ConcurrentHashMap<>();
    private final List<Transaction> ledger = Collections.synchronizedList(new ArrayList<>());
    private final NotificationService notificationService = new NotificationService();
    private final AccountDAO accountDAO = new AccountDAO();
    private final boolean mysqlConnected;

    public NexusBankService() {
        this.mysqlConnected = DatabaseConnection.isMySqlAvailable();
        seedInitialData();
    }

    private void seedInitialData() {
        if (mysqlConnected) {
            try {
                for (BankAccount acc : accountDAO.loadAllAccounts()) {
                    accounts.put(acc.getAccountNumber(), acc);
                }
            } catch (SQLException e) {
                System.err.println("[JDBC] Falling back to in-memory seed: " + e.getMessage());
            }
        }

        if (accounts.isEmpty()) {
            registerAccount("CUST-1001", "NXB1001001", "Aarav Sharma", "aarav.sharma@nexusbank.edu", "nexus123", 24850.00);
            registerAccount("CUST-1002", "NXB1001002", "Priya Nair", "priya.nair@nexusbank.edu", "nexus123", 18420.50);
            registerAccount("CUST-1003", "NXB1001003", "Rohan Verma", "rohan.verma@nexusbank.edu", "nexus123", 9150.75);
        }
    }

    public BankAccount registerAccount(String customerId, String accountNumber, String name,
                                       String email, String password, double initialBalance) {
        BankAccount account = new BankAccount(customerId, accountNumber, name, email, password, initialBalance);
        accounts.put(accountNumber, account);
        if (mysqlConnected) {
            try {
                accountDAO.saveAccount(account);
            } catch (SQLException ignored) { }
        }
        return account;
    }

    public BankAccount getAccount(String accountNumber) throws InvalidAccountException {
        BankAccount acc = accounts.get(accountNumber);
        if (acc == null) {
            throw new InvalidAccountException("Account not found: " + accountNumber, accountNumber);
        }
        return acc;
    }

    public Collection<BankAccount> getAllAccounts() {
        return accounts.values();
    }

    public List<Transaction> getLedger() {
        synchronized (ledger) {
            return new ArrayList<>(ledger);
        }
    }

    public NotificationService getNotificationService() {
        return notificationService;
    }

    public boolean isMysqlConnected() {
        return mysqlConnected;
    }

    /**
     * Runs a multi-threaded concurrent transaction simulation on the given account.
     * Demonstrates Main Thread, Thread States, Priorities, isAlive(), join(), and Synchronization.
     */
    public String runConcurrentSimulation(String accountNumber) throws InvalidAccountException {
        BankAccount primary = getAccount(accountNumber);
        BankAccount secondary = accounts.values().stream()
                .filter(a -> !a.getAccountNumber().equals(accountNumber))
                .findFirst()
                .orElse(primary);

        Thread mainThread = Thread.currentThread();
        StringBuilder report = new StringBuilder();
        report.append("=== JAVA MULTITHREADING SIMULATION REPORT ===\n");
        report.append(String.format("Main Thread: %s | Priority: %d | State: %s%n",
                mainThread.getName(), mainThread.getPriority(), mainThread.getState()));

        TransactionThread t1 = new TransactionThread(
                "TxWorker-Deposit", Thread.MAX_PRIORITY,
                primary, null, TransactionThread.Operation.DEPOSIT,
                1500.00, "Concurrent Payroll Credit", notificationService, ledger
        );
        TransactionThread t2 = new TransactionThread(
                "TxWorker-Withdraw", Thread.NORM_PRIORITY,
                primary, null, TransactionThread.Operation.WITHDRAW,
                650.00, "Concurrent Utility Debit", notificationService, ledger
        );
        TransactionThread t3 = new TransactionThread(
                "TxWorker-OverdraftTest", Thread.MIN_PRIORITY,
                primary, null, TransactionThread.Operation.WITHDRAW,
                9_999_999.00, "Simulated Insufficient Balance Check", notificationService, ledger
        );
        TransactionThread t4 = new TransactionThread(
                "TxWorker-Transfer", Thread.NORM_PRIORITY,
                primary, secondary, TransactionThread.Operation.TRANSFER,
                400.00, "Concurrent Peer Transfer", notificationService, ledger
        );

        List<TransactionThread> workers = List.of(t1, t2, t3, t4);

        for (TransactionThread worker : workers) {
            report.append(String.format("Before start -> %s | State: %s | isAlive: %s%n",
                    worker.getName(), worker.getState(), worker.isAlive()));
            worker.start();
            report.append(String.format("After start  -> %s | State: %s | isAlive: %s%n",
                    worker.getName(), worker.getState(), worker.isAlive()));
        }

        // Wait for all worker threads to finish using join()
        for (TransactionThread worker : workers) {
            try {
                worker.join();
                report.append(String.format("After join() -> %s | State: %s | isAlive: %s%n",
                        worker.getName(), worker.getState(), worker.isAlive()));
                if (worker.getExecutionTrace() != null) {
                    report.append(worker.getExecutionTrace());
                }
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
                report.append("Main thread interrupted while joining worker.\n");
            }
        }

        report.append(String.format("Final Synchronized Balance for %s: $%.2f%n",
                primary.getAccountNumber(), primary.getBalance()));
        return report.toString();
    }
}
