package com.nexusbank.model;

import java.time.Instant;
import java.util.UUID;

/**
 * Immutable Transaction record representing every banking event.
 */
public class Transaction {
    public enum Type {
        DEPOSIT,
        WITHDRAWAL,
        TRANSFER
    }

    public enum Status {
        COMPLETED,
        FAILED,
        PENDING
    }

    private final String transactionId;
    private final String accountNumber;
    private final String targetAccountNumber;
    private final double amount;
    private final Type type;
    private final Status status;
    private final String description;
    private final String timestamp;

    public Transaction(String accountNumber, String targetAccountNumber, double amount,
                       Type type, Status status, String description) {
        this(generateId(), accountNumber, targetAccountNumber, amount, type, status, description);
    }

    public Transaction(String transactionId, String accountNumber, String targetAccountNumber,
                       double amount, Type type, Status status, String description) {
        this.transactionId = transactionId;
        this.accountNumber = accountNumber;
        this.targetAccountNumber = targetAccountNumber;
        this.amount = amount;
        this.type = type;
        this.status = status;
        this.description = description;
        this.timestamp = Instant.now().toString();
    }

    public static String generateId() {
        return "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    public String getTransactionId() {
        return transactionId;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getTargetAccountNumber() {
        return targetAccountNumber;
    }

    public double getAmount() {
        return amount;
    }

    public Type getType() {
        return type;
    }

    public Status getStatus() {
        return status;
    }

    public String getDescription() {
        return description;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public String toJson() {
        return String.format(
                "{\"transactionId\":\"%s\",\"accountNumber\":\"%s\",\"targetAccountNumber\":%s,\"amount\":%.2f,\"type\":\"%s\",\"status\":\"%s\",\"description\":\"%s\",\"timestamp\":\"%s\"}",
                transactionId,
                accountNumber,
                targetAccountNumber == null ? "null" : "\"" + targetAccountNumber + "\"",
                amount,
                type.name(),
                status.name(),
                description.replace("\"", "\\\""),
                timestamp
        );
    }
}
