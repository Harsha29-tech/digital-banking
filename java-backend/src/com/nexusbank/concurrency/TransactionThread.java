package com.nexusbank.concurrency;

import com.nexusbank.exceptions.InsufficientBalanceException;
import com.nexusbank.exceptions.InvalidAccountException;
import com.nexusbank.exceptions.InvalidAmountException;
import com.nexusbank.exceptions.TransactionFailedException;
import com.nexusbank.model.BankAccount;
import com.nexusbank.model.Transaction;
import com.nexusbank.service.NotificationService;

import java.util.List;

/**
 * Demonstrates Java Module 4 Multithreading & Exception Handling:
 * - Extending java.lang.Thread
 * - Multiple catch blocks, nested try, finally, and chained exceptions
 * - Thread priorities, Thread.State inspection, isAlive(), join()
 * - Synchronized balance updates across concurrent workers
 */
public class TransactionThread extends Thread {

    public enum Operation {
        DEPOSIT,
        WITHDRAW,
        TRANSFER
    }

    private final BankAccount sourceAccount;
    private final BankAccount targetAccount;
    private final Operation operation;
    private final double amount;
    private final String description;
    private final NotificationService notificationService;
    private final List<Transaction> transactionLedger;

    private Transaction resultTransaction;
    private String executionTrace;

    public TransactionThread(
            String threadName,
            int priority,
            BankAccount sourceAccount,
            BankAccount targetAccount,
            Operation operation,
            double amount,
            String description,
            NotificationService notificationService,
            List<Transaction> transactionLedger
    ) {
        super(threadName);
        setPriority(Math.max(Thread.MIN_PRIORITY, Math.min(Thread.MAX_PRIORITY, priority)));
        this.sourceAccount = sourceAccount;
        this.targetAccount = targetAccount;
        this.operation = operation;
        this.amount = amount;
        this.description = description;
        this.notificationService = notificationService;
        this.transactionLedger = transactionLedger;
    }

    @Override
    public void run() {
        StringBuilder trace = new StringBuilder();
        trace.append(String.format("[%s | Priority=%d | State=%s] Started execution.%n",
                getName(), getPriority(), getState()));

        try {
            // Simulate realistic network/processing latency to surface concurrent scheduling
            Thread.sleep(120);

            // Nested try demonstrating input parsing / validation before account mutation
            try {
                if (sourceAccount == null) {
                    throw new NullPointerException("Source BankAccount reference is null.");
                }

                switch (operation) {
                    case DEPOSIT -> {
                        resultTransaction = sourceAccount.deposit(amount, description);
                        transactionLedger.add(resultTransaction);
                        notificationService.notifyTransactionSuccess(resultTransaction);
                    }
                    case WITHDRAW -> {
                        resultTransaction = sourceAccount.withdraw(amount, description);
                        transactionLedger.add(resultTransaction);
                        notificationService.notifyTransactionSuccess(resultTransaction);
                    }
                    case TRANSFER -> {
                        resultTransaction = sourceAccount.transfer(targetAccount, amount, description);
                        transactionLedger.add(resultTransaction);
                        notificationService.notifyTransactionSuccess(resultTransaction);
                    }
                }
                trace.append(String.format("[%s] Completed %s of ₹%.2f. New balance: ₹%.2f%n",
                        getName(), operation.name(), amount, sourceAccount.getBalance()));

            } catch (InvalidAmountException ex) {
                trace.append(String.format("[%s] Caught InvalidAmountException: %s%n", getName(), ex.getMessage()));
                notificationService.notifyTransactionFailed(sourceAccount.getAccountNumber(), ex.getMessage());
                recordFailedTransaction(ex.getMessage());
            } catch (InsufficientBalanceException ex) {
                trace.append(String.format("[%s] Caught InsufficientBalanceException (Shortfall: ₹%.2f)%n",
                        getName(), ex.getShortfall()));
                notificationService.notifyInsufficientBalance(
                        sourceAccount.getAccountNumber(), ex.getRequestedAmount(), ex.getCurrentBalance()
                );
                recordFailedTransaction(ex.getMessage());
            } catch (InvalidAccountException ex) {
                trace.append(String.format("[%s] Caught InvalidAccountException (%s): %s%n",
                        getName(), ex.getAccountNumber(), ex.getMessage()));
                notificationService.notifyTransactionFailed(sourceAccount.getAccountNumber(), ex.getMessage());
                recordFailedTransaction(ex.getMessage());
            } catch (TransactionFailedException ex) {
                // Demonstrate inspecting chained root cause via getCause()
                Throwable root = ex.getCause();
                trace.append(String.format("[%s] Caught Chained TransactionFailedException -> Root cause: %s (%s)%n",
                        getName(),
                        root != null ? root.getClass().getSimpleName() : "None",
                        root != null ? root.getMessage() : ex.getMessage()));
                if (root instanceof InsufficientBalanceException ibe) {
                    notificationService.notifyInsufficientBalance(
                            sourceAccount.getAccountNumber(), ibe.getRequestedAmount(), ibe.getCurrentBalance()
                    );
                } else {
                    notificationService.notifyTransactionFailed(sourceAccount.getAccountNumber(), ex.getMessage());
                }
                recordFailedTransaction(ex.getMessage());
            }
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            trace.append(String.format("[%s] Built-in InterruptedException: %s%n", getName(), ex.getMessage()));
        } catch (NullPointerException | IllegalArgumentException ex) {
            // Multiple built-in exception catch block
            trace.append(String.format("[%s] Built-in Runtime Exception: %s%n", getName(), ex.getMessage()));
        } finally {
            trace.append(String.format("[%s] Finally block reached. Finishing thread.%n", getName()));
            this.executionTrace = trace.toString();
        }
    }

    private void recordFailedTransaction(String reason) {
        if (sourceAccount == null) return;
        Transaction.Type txType = switch (operation) {
            case DEPOSIT -> Transaction.Type.DEPOSIT;
            case WITHDRAW -> Transaction.Type.WITHDRAWAL;
            case TRANSFER -> Transaction.Type.TRANSFER;
        };
        Transaction failed = new Transaction(
                sourceAccount.getAccountNumber(),
                targetAccount != null ? targetAccount.getAccountNumber() : null,
                amount,
                txType,
                Transaction.Status.FAILED,
                reason
        );
        transactionLedger.add(failed);
        resultTransaction = failed;
    }

    public Transaction getResultTransaction() {
        return resultTransaction;
    }

    public String getExecutionTrace() {
        return executionTrace;
    }
}
