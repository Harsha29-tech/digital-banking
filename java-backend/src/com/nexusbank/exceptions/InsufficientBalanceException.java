package com.nexusbank.exceptions;

/**
 * Custom checked exception thrown when an account has insufficient funds
 * for a requested withdrawal or transfer.
 */
public class InsufficientBalanceException extends Exception {
    private final double currentBalance;
    private final double requestedAmount;

    public InsufficientBalanceException(String message, double currentBalance, double requestedAmount) {
        super(message);
        this.currentBalance = currentBalance;
        this.requestedAmount = requestedAmount;
    }

    public double getCurrentBalance() {
        return currentBalance;
    }

    public double getRequestedAmount() {
        return requestedAmount;
    }

    public double getShortfall() {
        return Math.max(0, requestedAmount - currentBalance);
    }
}
