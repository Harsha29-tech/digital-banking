package com.nexusbank.db;

import com.nexusbank.model.BankAccount;
import com.nexusbank.model.Transaction;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * JDBC Data Access Object for persisting BankAccount balances and Transactions to MySQL.
 */
public class AccountDAO {

    public void saveAccount(BankAccount account) throws SQLException {
        String sql = """
                INSERT INTO bank_accounts (customer_id, account_number, customer_name, email, password_hash, balance)
                VALUES (?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE balance = VALUES(balance), customer_name = VALUES(customer_name)
                """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, account.getCustomerId());
            ps.setString(2, account.getAccountNumber());
            ps.setString(3, account.getCustomerName());
            ps.setString(4, account.getEmail());
            ps.setString(5, account.getPasswordHash());
            ps.setDouble(6, account.getBalance());
            ps.executeUpdate();
        }
    }

    public void updateBalance(String accountNumber, double newBalance) throws SQLException {
        String sql = "UPDATE bank_accounts SET balance = ? WHERE account_number = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setDouble(1, newBalance);
            ps.setString(2, accountNumber);
            ps.executeUpdate();
        }
    }

    public void saveTransaction(Transaction tx) throws SQLException {
        String sql = """
                INSERT INTO transactions (transaction_id, account_number, target_account_number, amount, type, status, description, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, tx.getTransactionId());
            ps.setString(2, tx.getAccountNumber());
            ps.setString(3, tx.getTargetAccountNumber());
            ps.setDouble(4, tx.getAmount());
            ps.setString(5, tx.getType().name());
            ps.setString(6, tx.getStatus().name());
            ps.setString(7, tx.getDescription());
            ps.setString(8, tx.getTimestamp());
            ps.executeUpdate();
        }
    }

    public List<BankAccount> loadAllAccounts() throws SQLException {
        List<BankAccount> accounts = new ArrayList<>();
        String sql = "SELECT customer_id, account_number, customer_name, email, password_hash, balance FROM bank_accounts";
        try (Connection conn = DatabaseConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                accounts.add(new BankAccount(
                        rs.getString("customer_id"),
                        rs.getString("account_number"),
                        rs.getString("customer_name"),
                        rs.getString("email"),
                        rs.getString("password_hash"),
                        rs.getDouble("balance")
                ));
            }
        }
        return accounts;
    }
}
