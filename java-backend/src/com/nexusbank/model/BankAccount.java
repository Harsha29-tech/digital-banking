package com.nexusbank.model;

import com.nexusbank.exceptions.InsufficientBalanceException;
import com.nexusbank.exceptions.InvalidAccountException;
import com.nexusbank.exceptions.InvalidAmountException;
import com.nexusbank.exceptions.TransactionFailedException;

import java.util.Objects;

/**
 * Core BankAccount entity demonstrating Encapsulation, Synchronization,
 * and Exception Handling (throw, throws, nested try, chained exceptions).
 */
public class BankAccount {
    private static final double MAX_SINGLE_TRANSACTION = 1_000_000.00;

    private final String customerId;
    private final String accountNumber;
    private final String customerName;
    private final String email;
    private final String passwordHash;
    private double balance;

    public BankAccount(String customerId, String accountNumber, String customerName,
                       String email, String passwordHash, double initialBalance) {
        this.customerId = Objects.requireNonNull(customerId, "Customer ID cannot be null");
        this.accountNumber = Objects.requireNonNull(accountNumber, "Account number cannot be null");
        this.customerName = Objects.requireNonNull(customerName, "Customer name cannot be null");
        this.email = Objects.requireNonNull(email, "Email cannot be null");
        this.passwordHash = passwordHash;
        this.balance = Math.max(0.0, initialBalance);
    }

    public String getCustomerId() {
        return customerId;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public synchronized double getBalance() {
        return balance;
    }

    /**
     * Thread-safe deposit operation with custom exception validation.
     */
    public synchronized Transaction deposit(double amount, String description)
            throws InvalidAmountException {
        if (Double.isNaN(amount) || Double.isInfinite(amount) || amount <= 0) {
            throw new InvalidAmountException("Deposit amount must be greater than zero.", amount);
        }
        if (amount > MAX_SINGLE_TRANSACTION) {
            throw new InvalidAmountException("Deposit exceeds maximum simulated limit of ₹10,00,000.", amount);
        }

        balance += amount;
        return new Transaction(
                accountNumber,
                null,
                amount,
                Transaction.Type.DEPOSIT,
                Transaction.Status.COMPLETED,
                description != null && !description.isBlank() ? description : "Direct Cash Deposit"
        );
    }

    /**
     * Thread-safe withdrawal operation with balance check and custom exceptions.
     */
    public synchronized Transaction withdraw(double amount, String description)
            throws InvalidAmountException, InsufficientBalanceException {
        if (Double.isNaN(amount) || Double.isInfinite(amount) || amount <= 0) {
            throw new InvalidAmountException("Withdrawal amount must be greater than zero.", amount);
        }
        if (amount > balance) {
            throw new InsufficientBalanceException(
                    String.format("Insufficient funds in %s. Available: ₹%.2f, Requested: ₹%.2f",
                            accountNumber, balance, amount),
                    balance,
                    amount
            );
        }

        balance -= amount;
        return new Transaction(
                accountNumber,
                null,
                amount,
                Transaction.Type.WITHDRAWAL,
                Transaction.Status.COMPLETED,
                description != null && !description.isBlank() ? description : "Account Withdrawal"
        );
    }

    /**
     * Atomic money transfer between two accounts using ordered lock acquisition
     * to prevent deadlocks and nested try / chained exception demonstration.
     */
    public Transaction transfer(BankAccount recipient, double amount, String description)
            throws InvalidAccountException, TransactionFailedException {
        if (recipient == null) {
            throw new InvalidAccountException("Recipient account does not exist.", "UNKNOWN");
        }
        if (recipient.getAccountNumber().equals(this.accountNumber)) {
            throw new InvalidAccountException("Cannot transfer funds to the same account.", this.accountNumber);
        }

        // Consistent lock ordering by accountNumber prevents circular deadlock
        BankAccount firstLock = this.accountNumber.compareTo(recipient.accountNumber) < 0 ? this : recipient;
        BankAccount secondLock = firstLock == this ? recipient : this;

        String pendingTxId = Transaction.generateId();

        synchronized (firstLock) {
            synchronized (secondLock) {
                try {
                    // Nested try demonstrating inner validation vs outer rollback/chaining
                    try {
                        if (amount <= 0 || Double.isNaN(amount)) {
                            throw new InvalidAmountException("Transfer amount must be positive.", amount);
                        }
                        if (amount > this.balance) {
                            throw new InsufficientBalanceException(
                                    "Insufficient balance for transfer.",
                                    this.balance,
                                    amount
                            );
                        }
                    } catch (InvalidAmountException | InsufficientBalanceException innerEx) {
                        // Chained exception wrapping root cause
                        throw new TransactionFailedException(
                                pendingTxId,
                                "Transfer aborted for account " + this.accountNumber + ": " + innerEx.getMessage(),
                                innerEx
                        );
                    }

                    this.balance -= amount;
                    recipient.balance += amount;

                    return new Transaction(
                            pendingTxId,
                            this.accountNumber,
                            recipient.getAccountNumber(),
                            amount,
                            Transaction.Type.TRANSFER,
                            Transaction.Status.COMPLETED,
                            description != null && !description.isBlank()
                                    ? description
                                    : "Transfer to " + recipient.getCustomerName()
                    );
                } finally {
                    // Finally block executes regardless of success or exception
                    System.out.printf("[AUDIT] Transfer attempt %s finalized for %s -> %s%n",
                            pendingTxId, this.accountNumber, recipient.getAccountNumber());
                }
            }
        }
    }

    public String toJson() {
        return String.format(
                "{\"customerId\":\"%s\",\"accountNumber\":\"%s\",\"customerName\":\"%s\",\"email\":\"%s\",\"balance\":%.2f}",
                escape(customerId), escape(accountNumber), escape(customerName), escape(email), getBalance()
        );
    }

    private static String escape(String value) {
        return value == null ? "" : value.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
