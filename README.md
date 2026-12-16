# NEXUS BANK — Smart Digital Banking & Notification System

> **Educational Java OOP Module 4 Case Study** (3rd-Semester Engineering Project)  
> *Simulated online banking system — does not connect to real banks or process real money.*

---

## Project Structure

The frontend simulation and the Java OOP backend are strictly separated into dedicated directories:

```text
├── src/                                  # Frontend Web Application (HTML/CSS/TypeScript/React)
│   ├── components/
│   │   ├── DashboardView.tsx             # KPI Balance Cards, Charts & Live Feed
│   │   ├── ActivityChart.tsx             # Interactive SVG Cashflow Chart
│   │   ├── OperationsView.tsx            # Deposit, Withdraw & Transfer Workflows
│   │   ├── TransactionsView.tsx          # Searchable Ledger, Filters & CSV Export
│   │   ├── NotificationsView.tsx         # Smart Notification Centre
│   │   ├── AccountProfileView.tsx        # Customer Profile & Virtual Debit Card
│   │   ├── AdminJavaLabView.tsx          # Admin Monitoring + Multithreading Simulator + Java Source
│   │   ├── ReceiptModal.tsx              # Printable & Downloadable Transaction Receipts
│   │   └── SettingsView.tsx              # Light Mode, INR Currency, Endpoint Config & Demo Reset
│   ├── services/
│   │   └── localBankingEngine.ts         # Browser localStorage simulation + custom Exception classes
│   ├── data/
│   │   └── javaSourceBundle.ts           # Viewable Java classes inside the UI
│   └── types/banking.ts
│
├── java-backend/                         # Standalone Java OOP Backend (JDK 17+)
│   ├── sql/
│   │   └── schema.sql                    # MySQL Database Schema & Sample Accounts
│   └── src/com/nexusbank/
│       ├── Main.java                     # Entry point (HTTP API Server + CLI Demo)
│       ├── api/NexusBankHttpServer.java  # Lightweight JDK HttpServer REST API (port 8080)
│       ├── model/
│       │   ├── BankAccount.java          # Synchronized deposit, withdraw & deadlock-safe transfer
│       │   └── Transaction.java          # Immutable ledger record
│       ├── service/
│       │   ├── NexusBankService.java     # Core banking engine & concurrent thread runner
│       │   └── NotificationService.java  # Thread-safe notification generator
│       ├── concurrency/
│       │   └── TransactionThread.java    # Java Thread worker demonstrating Module 4 concepts
│       ├── exceptions/
│       │   ├── InsufficientBalanceException.java
│       │   ├── InvalidAmountException.java
│       │   ├── InvalidAccountException.java
│       │   └── TransactionFailedException.java
│       └── db/
│           ├── DatabaseConnection.java   # JDBC MySQL connector
│           └── AccountDAO.java           # PreparedStatement CRUD DAO
```

---

## Java Module 4 Concepts Demonstrated

| Concept | Where Implemented |
| --- | --- |
| **`try` & `catch` / Multiple `catch` blocks** | `TransactionThread.java`, `NexusBankHttpServer.java` |
| **Nested `try` statements** | `BankAccount.transfer()`, `TransactionThread.run()` |
| **`throw` and `throws`** | `BankAccount.deposit()`, `BankAccount.withdraw()`, `BankAccount.transfer()` |
| **`finally` block** | `BankAccount.transfer()`, `TransactionThread.run()` |
| **Built-in Exceptions** | `NumberFormatException`, `NullPointerException`, `IllegalArgumentException`, `InterruptedException` |
| **User-Defined Exceptions** | `InsufficientBalanceException`, `InvalidAmountException`, `InvalidAccountException` |
| **Chained Exceptions** | `TransactionFailedException(txId, msg, cause)` wrapping root exceptions |
| **Java `Thread` Class & Multiple Threads** | `TransactionThread extends Thread` in `NexusBankService.runConcurrentSimulation()` |
| **Main Thread, `isAlive()`, `join()`** | `NexusBankService.runConcurrentSimulation()` |
| **Thread Priorities & `Thread.State`** | `setPriority(MIN/NORM/MAX_PRIORITY)` and `worker.getState()` |
| **Thread Synchronization** | `synchronized` methods on `BankAccount` + ordered dual-account locks for transfers |

---

## Sample Banking Accounts (Pre-Seeded)

| Customer Name | Customer ID | Account Number | Email | Password | Starting Balance | Role |
| --- | --- | --- | --- | --- | --- | --- |
| Aarav Sharma | `CUST-1001` | `NXB1001001` | `aarav.sharma@nexusbank.edu` | `password123` | `₹24,850.00` | Customer |
| Priya Nair | `CUST-1002` | `NXB1001002` | `priya.nair@nexusbank.edu` | `password123` | `₹18,420.50` | Customer |
| Rohan Verma | `CUST-1003` | `NXB1001003` | `rohan.verma@nexusbank.edu` | `password123` | `₹9,150.75` | Customer |
| Ananya Iyer | `ADMIN-001` | `NXB9000001` | `admin@nexusbank.edu` | `admin123` | `₹1,42,500.00` | Admin |

---

## How to Run Separately

### 1. Run the Frontend Web Application (localStorage Simulation Mode)
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser. All transactions, accounts, notifications, receipts, and the interactive Java Multithreading Lab work immediately using `localStorage`.

### 2. Compile & Run the Java Backend (JDK 17+ Required)
No external Maven/Gradle libraries are needed to compile and start the core Java REST API and CLI simulation:

```bash
cd java-backend
mkdir -p out
javac -d out $(find src -name "*.java")

# Option A: Start REST API Server (http://localhost:8080/api) + run Multithreading report
java -cp out com.nexusbank.Main

# Option B: Run Interactive CLI Menu
java -cp out com.nexusbank.Main --cli
```

### 3. Optional MySQL + JDBC Setup
1. Import `java-backend/sql/schema.sql` into MySQL:
   ```bash
   mysql -u root -p < java-backend/sql/schema.sql
   ```
2. Download the MySQL Connector/J `.jar` and include it on the classpath:
   ```bash
   export MYSQL_URL="jdbc:mysql://localhost:3306/nexus_bank?useSSL=false&serverTimezone=UTC"
   export MYSQL_USER="root"
   export MYSQL_PASSWORD="your_password"
   java -cp "out:mysql-connector-j-8.4.0.jar" com.nexusbank.Main
   ```
   *(If MySQL is not running, `NexusBankService` automatically runs with its thread-safe in-memory ledger.)*
