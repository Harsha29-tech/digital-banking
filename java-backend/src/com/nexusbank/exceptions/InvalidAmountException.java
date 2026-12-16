package com.nexusbank.exceptions;

/**
 * Custom checked exception thrown when a transaction amount is zero,
 * negative, NaN, or exceeds simulated single-transaction limits.
 */
public class InvalidAmountException extends Exception {
    private final double attemptedAmount;

    public InvalidAmountException(String message, double attemptedAmount) {
        super(message);
        this.attemptedAmount = attemptedAmount;
    }

    public double getAttemptedAmount() {
        return attemptedAmount;
    }
}
