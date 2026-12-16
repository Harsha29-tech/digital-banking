package com.nexusbank.exceptions;

/**
 * High-level banking exception used to demonstrate Java Chained Exceptions.
 * Wraps root-cause exceptions (e.g., InsufficientBalanceException, InvalidAmountException,
 * or SQLException) via constructor chaining or initCause().
 */
public class TransactionFailedException extends Exception {
    private final String transactionId;

    public TransactionFailedException(String transactionId, String message, Throwable cause) {
        super(message, cause); // Chained exception constructor
        this.transactionId = transactionId;
    }

    public TransactionFailedException(String transactionId, String message) {
        super(message);
        this.transactionId = transactionId;
    }

    public String getTransactionId() {
        return transactionId;
    }
}
