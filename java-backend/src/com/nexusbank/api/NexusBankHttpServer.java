package com.nexusbank.api;

import com.nexusbank.exceptions.InsufficientBalanceException;
import com.nexusbank.exceptions.InvalidAccountException;
import com.nexusbank.exceptions.InvalidAmountException;
import com.nexusbank.exceptions.TransactionFailedException;
import com.nexusbank.model.BankAccount;
import com.nexusbank.model.Transaction;
import com.nexusbank.service.NexusBankService;
import com.nexusbank.service.NotificationService;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Lightweight JDK-native HTTP REST API Server (no external frameworks required).
 * Exposes /api/accounts, /api/deposit, /api/withdraw, /api/transfer,
 * /api/transactions, /api/notifications, and /api/threads/simulate on port 8080.
 */
public class NexusBankHttpServer {
    private final NexusBankService bankService;
    private final int port;
    private HttpServer server;

    public NexusBankHttpServer(NexusBankService bankService, int port) {
        this.bankService = bankService;
        this.port = port;
    }

    public void start() throws IOException {
        server = HttpServer.create(new InetSocketAddress(port), 0);
        server.setExecutor(Executors.newFixedThreadPool(8));

        server.createContext("/api/health", exchange -> {
            if (handleCors(exchange)) return;
            sendJson(exchange, 200, "{\"status\":\"ok\",\"engine\":\"NexusBank Java OOP Backend\"}");
        });

        server.createContext("/api/accounts", this::handleAccounts);
        server.createContext("/api/deposit", this::handleDeposit);
        server.createContext("/api/withdraw", this::handleWithdraw);
        server.createContext("/api/transfer", this::handleTransfer);
        server.createContext("/api/transactions", this::handleTransactions);
        server.createContext("/api/notifications", this::handleNotifications);
        server.createContext("/api/threads/simulate", this::handleThreadSimulation);

        server.start();
        System.out.println("Nexus Bank Java REST API running at http://localhost:" + port + "/api");
    }

    private void handleAccounts(HttpExchange exchange) throws IOException {
        if (handleCors(exchange)) return;
        if ("GET".equalsIgnoreCase(exchange.getRequestMethod())) {
            String json = "[" + bankService.getAllAccounts().stream()
                    .map(BankAccount::toJson)
                    .collect(Collectors.joining(",")) + "]";
            sendJson(exchange, 200, json);
            return;
        }
        sendJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
    }

    private void handleDeposit(HttpExchange exchange) throws IOException {
        if (handleCors(exchange)) return;
        if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
            sendJson(exchange, 405, "{\"error\":\"Use POST\"}");
            return;
        }
        Map<String, String> body = parseSimpleJson(readBody(exchange));
        String accNum = body.get("accountNumber");
        String amountStr = body.get("amount");
        String desc = body.getOrDefault("description", "API Deposit");

        try {
            double amount = Double.parseDouble(amountStr);
            BankAccount account = bankService.getAccount(accNum);
            Transaction tx = account.deposit(amount, desc);
            bankService.getLedger().add(tx);
            bankService.getNotificationService().notifyTransactionSuccess(tx);
            sendJson(exchange, 200, "{\"transaction\":" + tx.toJson() + ",\"balance\":" + account.getBalance() + "}");
        } catch (NumberFormatException e) {
            sendJson(exchange, 400, "{\"error\":\"NumberFormatException: Invalid numeric amount\"}");
        } catch (InvalidAccountException | InvalidAmountException e) {
            sendJson(exchange, 400, "{\"error\":\"" + e.getClass().getSimpleName() + ": " + escape(e.getMessage()) + "\"}");
        }
    }

    private void handleWithdraw(HttpExchange exchange) throws IOException {
        if (handleCors(exchange)) return;
        if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
            sendJson(exchange, 405, "{\"error\":\"Use POST\"}");
            return;
        }
        Map<String, String> body = parseSimpleJson(readBody(exchange));
        String accNum = body.get("accountNumber");
        String amountStr = body.get("amount");
        String desc = body.getOrDefault("description", "API Withdrawal");

        try {
            double amount = Double.parseDouble(amountStr);
            BankAccount account = bankService.getAccount(accNum);
            Transaction tx = account.withdraw(amount, desc);
            bankService.getLedger().add(tx);
            bankService.getNotificationService().notifyTransactionSuccess(tx);
            sendJson(exchange, 200, "{\"transaction\":" + tx.toJson() + ",\"balance\":" + account.getBalance() + "}");
        } catch (NumberFormatException e) {
            sendJson(exchange, 400, "{\"error\":\"NumberFormatException: Invalid numeric amount\"}");
        } catch (InsufficientBalanceException e) {
            bankService.getNotificationService().notifyInsufficientBalance(accNum, e.getRequestedAmount(), e.getCurrentBalance());
            sendJson(exchange, 400, "{\"error\":\"InsufficientBalanceException: " + escape(e.getMessage()) + "\"}");
        } catch (InvalidAccountException | InvalidAmountException e) {
            sendJson(exchange, 400, "{\"error\":\"" + e.getClass().getSimpleName() + ": " + escape(e.getMessage()) + "\"}");
        }
    }

    private void handleTransfer(HttpExchange exchange) throws IOException {
        if (handleCors(exchange)) return;
        if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
            sendJson(exchange, 405, "{\"error\":\"Use POST\"}");
            return;
        }
        Map<String, String> body = parseSimpleJson(readBody(exchange));
        String fromAcc = body.get("fromAccount");
        String toAcc = body.get("toAccount");
        String amountStr = body.get("amount");
        String desc = body.getOrDefault("description", "API Transfer");

        try {
            double amount = Double.parseDouble(amountStr);
            BankAccount sender = bankService.getAccount(fromAcc);
            BankAccount receiver = bankService.getAccount(toAcc);
            Transaction tx = sender.transfer(receiver, amount, desc);
            bankService.getLedger().add(tx);
            bankService.getNotificationService().notifyTransactionSuccess(tx);
            sendJson(exchange, 200, "{\"transaction\":" + tx.toJson() + ",\"balance\":" + sender.getBalance() + "}");
        } catch (NumberFormatException e) {
            sendJson(exchange, 400, "{\"error\":\"NumberFormatException: Invalid numeric amount\"}");
        } catch (InvalidAccountException e) {
            sendJson(exchange, 400, "{\"error\":\"InvalidAccountException: " + escape(e.getMessage()) + "\"}");
        } catch (TransactionFailedException e) {
            Throwable cause = e.getCause();
            String root = cause != null ? cause.getClass().getSimpleName() + " -> " + cause.getMessage() : e.getMessage();
            sendJson(exchange, 400, "{\"error\":\"TransactionFailedException (Chained): " + escape(root) + "\"}");
        }
    }

    private void handleTransactions(HttpExchange exchange) throws IOException {
        if (handleCors(exchange)) return;
        List<Transaction> list = bankService.getLedger();
        String json = "[" + list.stream().map(Transaction::toJson).collect(Collectors.joining(",")) + "]";
        sendJson(exchange, 200, json);
    }

    private void handleNotifications(HttpExchange exchange) throws IOException {
        if (handleCors(exchange)) return;
        List<NotificationService.Notification> list = bankService.getNotificationService().getAllNotifications();
        String json = "[" + list.stream().map(NotificationService.Notification::toJson).collect(Collectors.joining(",")) + "]";
        sendJson(exchange, 200, json);
    }

    private void handleThreadSimulation(HttpExchange exchange) throws IOException {
        if (handleCors(exchange)) return;
        Map<String, String> body = parseSimpleJson(readBody(exchange));
        String accNum = body.getOrDefault("accountNumber", "NXB1001001");
        try {
            String report = bankService.runConcurrentSimulation(accNum);
            sendJson(exchange, 200, "{\"report\":\"" + escape(report).replace("\n", "\\n") + "\"}");
        } catch (InvalidAccountException e) {
            sendJson(exchange, 400, "{\"error\":\"" + escape(e.getMessage()) + "\"}");
        }
    }

    private boolean handleCors(HttpExchange exchange) throws IOException {
        exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");
        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return true;
        }
        return false;
    }

    private String readBody(HttpExchange exchange) throws IOException {
        try (InputStream is = exchange.getRequestBody()) {
            return new String(is.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private void sendJson(HttpExchange exchange, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private Map<String, String> parseSimpleJson(String json) {
        Map<String, String> map = new HashMap<>();
        if (json == null || json.isBlank()) return map;
        Matcher m = Pattern.compile("\"([^\"]+)\"\\s*:\\s*(?:\"([^\"]*)\"|([0-9.\\-]+))").matcher(json);
        while (m.find()) {
            map.put(m.group(1), m.group(2) != null ? m.group(2) : m.group(3));
        }
        return map;
    }

    private String escape(String value) {
        return value == null ? "" : value.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
