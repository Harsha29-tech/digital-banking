export interface JavaSourceFile {
  filename: string;
  packagePath: string;
  conceptSummary: string;
  code: string;
}

export const JAVA_SOURCE_FILES: JavaSourceFile[] = [
  {
    filename: 'BankAccount.java',
    packagePath: 'java-backend/src/com/nexusbank/model/BankAccount.java',
    conceptSummary: 'Encapsulation, synchronized methods & ordered locks, nested try, finally, and chained exceptions',
    code: `package com.nexusbank.model;

import com.nexusbank.exceptions.InsufficientBalanceException;
import com.nexusbank.exceptions.InvalidAccountException;
import com.nexusbank.exceptions.InvalidAmountException;
import com.nexusbank.exceptions.TransactionFailedException;

public class BankAccount {
    private static final double MAX_SINGLE_TRANSACTION = 1_000_000.00;
    private final String customerId;
    private final String accountNumber;
    private final String customerName;
    private double balance;

    public synchronized double getBalance() {
        return balance;
    }

    public synchronized Transaction deposit(double amount, String description)
            throws InvalidAmountException {
        if (Double.isNaN(amount) || amount <= 0) {
            throw new InvalidAmountException("Deposit amount must be greater than zero.", amount);
        }
        balance += amount;
        return new Transaction(accountNumber, null, amount,
                Transaction.Type.DEPOSIT, Transaction.Status.COMPLETED, description);
    }

    public synchronized Transaction withdraw(double amount, String description)
            throws InvalidAmountException, InsufficientBalanceException {
        if (Double.isNaN(amount) || amount <= 0) {
            throw new InvalidAmountException("Withdrawal amount must be greater than zero.", amount);
        }
        if (amount > balance) {
            throw new InsufficientBalanceException(
                "Insufficient funds in " + accountNumber, balance, amount);
        }
        balance -= amount;
        return new Transaction(accountNumber, null, amount,
                Transaction.Type.WITHDRAWAL, Transaction.Status.COMPLETED, description);
    }

    public Transaction transfer(BankAccount recipient, double amount, String description)
            throws InvalidAccountException, TransactionFailedException {
        if (recipient == null || recipient.accountNumber.equals(this.accountNumber)) {
            throw new InvalidAccountException("Invalid recipient account.", this.accountNumber);
        }
        BankAccount first = this.accountNumber.compareTo(recipient.accountNumber) < 0 ? this : recipient;
        BankAccount second = first == this ? recipient : this;

        synchronized (first) {
            synchronized (second) {
                try {
                    try {
                        if (amount <= 0) throw new InvalidAmountException("Amount must be positive.", amount);
                        if (amount > this.balance) throw new InsufficientBalanceException("Insufficient balance.", this.balance, amount);
                    } catch (InvalidAmountException | InsufficientBalanceException innerEx) {
                        throw new TransactionFailedException("TXN", "Transfer aborted", innerEx);
                    }
                    this.balance -= amount;
                    recipient.balance += amount;
                    return new Transaction(this.accountNumber, recipient.accountNumber, amount,
                            Transaction.Type.TRANSFER, Transaction.Status.COMPLETED, description);
                } finally {
                    System.out.println("[AUDIT] Transfer finalized for " + this.accountNumber);
                }
            }
        }
    }
}`,
  },
  {
    filename: 'TransactionThread.java',
    packagePath: 'java-backend/src/com/nexusbank/concurrency/TransactionThread.java',
    conceptSummary: 'Extends Thread, priorities, Thread.State, multiple catch blocks, nested try, finally, and chained exception handling',
    code: `package com.nexusbank.concurrency;

import com.nexusbank.exceptions.*;
import com.nexusbank.model.*;
import com.nexusbank.service.NotificationService;

public class TransactionThread extends Thread {
    private final BankAccount sourceAccount;
    private final BankAccount targetAccount;
    private final Operation operation;
    private final double amount;

    public TransactionThread(String name, int priority, BankAccount source,
                             BankAccount target, Operation op, double amount) {
        super(name);
        setPriority(priority);
        this.sourceAccount = source;
        this.targetAccount = target;
        this.operation = op;
        this.amount = amount;
    }

    @Override
    public void run() {
        try {
            Thread.sleep(120);
            try {
                switch (operation) {
                    case DEPOSIT -> sourceAccount.deposit(amount, "Thread Deposit");
                    case WITHDRAW -> sourceAccount.withdraw(amount, "Thread Withdraw");
                    case TRANSFER -> sourceAccount.transfer(targetAccount, amount, "Thread Transfer");
                }
            } catch (InvalidAmountException ex) {
                System.err.println("Caught InvalidAmountException: " + ex.getMessage());
            } catch (InsufficientBalanceException ex) {
                System.err.println("Caught InsufficientBalanceException: Shortfall ₹" + ex.getShortfall());
            } catch (InvalidAccountException ex) {
                System.err.println("Caught InvalidAccountException: " + ex.getAccountNumber());
            } catch (TransactionFailedException ex) {
                System.err.println("Chained Cause: " + ex.getCause().getClass().getSimpleName());
            }
        } catch (InterruptedException | NullPointerException ex) {
            System.err.println("Built-in Exception: " + ex.getMessage());
        } finally {
            System.out.println(getName() + " reached finally block.");
        }
    }
}`,
  },
  {
    filename: 'CustomExceptions.java',
    packagePath: 'java-backend/src/com/nexusbank/exceptions/*.java',
    conceptSummary: 'User-defined checked exceptions: InsufficientBalanceException, InvalidAmountException, InvalidAccountException, TransactionFailedException',
    code: `public class InsufficientBalanceException extends Exception {
    private final double currentBalance;
    private final double requestedAmount;
    public InsufficientBalanceException(String msg, double bal, double req) {
        super(msg);
        this.currentBalance = bal;
        this.requestedAmount = req;
    }
    public double getShortfall() { return Math.max(0, requestedAmount - currentBalance); }
}

public class InvalidAmountException extends Exception {
    private final double attemptedAmount;
    public InvalidAmountException(String msg, double amt) {
        super(msg);
        this.attemptedAmount = amt;
    }
}

public class InvalidAccountException extends Exception {
    private final String accountNumber;
    public InvalidAccountException(String msg, String acc) {
        super(msg);
        this.accountNumber = acc;
    }
}

public class TransactionFailedException extends Exception {
    public TransactionFailedException(String txId, String msg, Throwable cause) {
        super(msg, cause); // Chained exception
    }
}`,
  },
  {
    filename: 'NotificationService.java',
    packagePath: 'java-backend/src/com/nexusbank/service/NotificationService.java',
    conceptSummary: 'Thread-safe synchronizedList notification dispatcher for transaction alerts',
    code: `package com.nexusbank.service;

import com.nexusbank.model.Transaction;
import java.util.*;

public class NotificationService {
    private final List<Notification> notifications = Collections.synchronizedList(new ArrayList<>());

    public void notifyTransactionSuccess(Transaction tx) {
        String title = switch (tx.getType()) {
            case DEPOSIT -> "Deposit Successful";
            case WITHDRAWAL -> "Withdrawal Successful";
            case TRANSFER -> "Money Transfer Completed";
        };
        sendNotification(new Notification(tx.getAccountNumber(), title,
            "Processed $" + tx.getAmount() + " (" + tx.getTransactionId() + ")", Severity.SUCCESS));
    }

    public void notifyInsufficientBalance(String accountNumber, double requested, double available) {
        sendNotification(new Notification(accountNumber, "Insufficient Balance Warning",
            "Requested $" + requested + ", Available $" + available, Severity.WARNING));
    }
}`,
  },
  {
    filename: 'AccountDAO.java (JDBC + MySQL)',
    packagePath: 'java-backend/src/com/nexusbank/db/AccountDAO.java',
    conceptSummary: 'JDBC PreparedStatement persistence for BankAccount and Transaction tables in MySQL',
    code: `package com.nexusbank.db;

import com.nexusbank.model.BankAccount;
import java.sql.*;

public class AccountDAO {
    public void updateBalance(String accountNumber, double newBalance) throws SQLException {
        String sql = "UPDATE bank_accounts SET balance = ? WHERE account_number = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setDouble(1, newBalance);
            ps.setString(2, accountNumber);
            ps.executeUpdate();
        }
    }
}`,
  },
];
