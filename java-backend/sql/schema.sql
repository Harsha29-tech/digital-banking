CREATE DATABASE IF NOT EXISTS nexus_bank;
USE nexus_bank;

CREATE TABLE IF NOT EXISTS bank_accounts (
    customer_id VARCHAR(32) NOT NULL,
    account_number VARCHAR(32) PRIMARY KEY,
    customer_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    balance DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transactions (
    transaction_id VARCHAR(32) PRIMARY KEY,
    account_number VARCHAR(32) NOT NULL,
    target_account_number VARCHAR(32) NULL,
    amount DECIMAL(15, 2) NOT NULL,
    type ENUM('DEPOSIT', 'WITHDRAWAL', 'TRANSFER') NOT NULL,
    status ENUM('COMPLETED', 'FAILED', 'PENDING') NOT NULL,
    description VARCHAR(255) NOT NULL,
    created_at VARCHAR(64) NOT NULL,
    FOREIGN KEY (account_number) REFERENCES bank_accounts(account_number)
);

CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(32) PRIMARY KEY,
    account_number VARCHAR(32) NOT NULL,
    title VARCHAR(120) NOT NULL,
    message TEXT NOT NULL,
    severity ENUM('SUCCESS', 'WARNING', 'ERROR', 'INFO') NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at VARCHAR(64) NOT NULL
);

INSERT IGNORE INTO bank_accounts (customer_id, account_number, customer_name, email, password_hash, balance)
VALUES
    ('CUST-1001', 'NXB1001001', 'Aarav Sharma', 'aarav.sharma@nexusbank.edu', 'nexus123', 24850.00),
    ('CUST-1002', 'NXB1001002', 'Priya Nair', 'priya.nair@nexusbank.edu', 'nexus123', 18420.50),
    ('CUST-1003', 'NXB1001003', 'Rohan Verma', 'rohan.verma@nexusbank.edu', 'nexus123', 9150.75);
