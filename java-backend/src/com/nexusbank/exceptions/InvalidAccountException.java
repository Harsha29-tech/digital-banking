package com.nexusbank.exceptions;

/**
 * Custom checked exception thrown when a target or source account
 * does not exist, is inactive, or matches the sender during transfer.
 */
public class InvalidAccountException extends Exception {
    private final String accountNumber;

    public InvalidAccountException(String message, String accountNumber) {
        super(message);
        this.accountNumber = accountNumber;
    }

    public String getAccountNumber() {
        return accountNumber;
    }
}
