package com.nexusbank.service;

import com.nexusbank.model.Transaction;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

/**
 * Thread-safe NotificationService generating real-time banking alerts
 * for successful deposits, withdrawals, transfers, and exception warnings.
 */
public class NotificationService {

    public enum Severity {
        SUCCESS,
        WARNING,
        ERROR,
        INFO
    }

    public static class Notification {
        private final String id;
        private final String accountNumber;
        private final String title;
        private final String message;
        private final Severity severity;
        private final String timestamp;
        private boolean read;

        public Notification(String accountNumber, String title, String message, Severity severity) {
            this.id = "NTF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            this.accountNumber = accountNumber;
            this.title = title;
            this.message = message;
            this.severity = severity;
            this.timestamp = Instant.now().toString();
            this.read = false;
        }

        public String getId() { return id; }
        public String getAccountNumber() { return accountNumber; }
        public String getTitle() { return title; }
        public String getMessage() { return message; }
        public Severity getSeverity() { return severity; }
        public String getTimestamp() { return timestamp; }
        public boolean isRead() { return read; }
        public void markRead() { this.read = true; }

        public String toJson() {
            return String.format(
                    "{\"id\":\"%s\",\"accountNumber\":\"%s\",\"title\":\"%s\",\"message\":\"%s\",\"severity\":\"%s\",\"timestamp\":\"%s\",\"read\":%s}",
                    id, accountNumber, escape(title), escape(message), severity.name(), timestamp, read
            );
        }

        private String escape(String s) {
            return s == null ? "" : s.replace("\"", "\\\"");
        }
    }

    private final List<Notification> notifications = Collections.synchronizedList(new ArrayList<>());

    public void notifyTransactionSuccess(Transaction tx) {
        String title;
        String message;
        switch (tx.getType()) {
            case DEPOSIT -> {
                title = "Deposit Successful";
                message = String.format("Credited ₹%.2f to account %s (%s).",
                        tx.getAmount(), tx.getAccountNumber(), tx.getTransactionId());
            }
            case WITHDRAWAL -> {
                title = "Withdrawal Successful";
                message = String.format("Debited ₹%.2f from account %s (%s).",
                        tx.getAmount(), tx.getAccountNumber(), tx.getTransactionId());
            }
            case TRANSFER -> {
                title = "Money Transfer Completed";
                message = String.format("Transferred ₹%.2f from %s to %s (%s).",
                        tx.getAmount(), tx.getAccountNumber(), tx.getTargetAccountNumber(), tx.getTransactionId());
            }
            default -> {
                title = "Transaction Processed";
                message = "Transaction " + tx.getTransactionId() + " completed.";
            }
        }
        sendNotification(new Notification(tx.getAccountNumber(), title, message, Severity.SUCCESS));
    }

    public void notifyInsufficientBalance(String accountNumber, double requested, double available) {
        String msg = String.format(
                "Attempted ₹%.2f debit on %s failed. Available balance is ₹%.2f.",
                requested, accountNumber, available
        );
        sendNotification(new Notification(accountNumber, "Insufficient Balance Warning", msg, Severity.WARNING));
    }

    public void notifyTransactionFailed(String accountNumber, String reason) {
        sendNotification(new Notification(accountNumber, "Transaction Failed Alert", reason, Severity.ERROR));
    }

    public void sendNotification(Notification notification) {
        notifications.add(0, notification);
        System.out.printf("[NOTIFICATION][%s] %s: %s%n",
                notification.getSeverity(), notification.getTitle(), notification.getMessage());
    }

    public List<Notification> getAllNotifications() {
        synchronized (notifications) {
            return new ArrayList<>(notifications);
        }
    }
}
