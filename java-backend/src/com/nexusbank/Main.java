package com.nexusbank;

import com.nexusbank.api.NexusBankHttpServer;
import com.nexusbank.exceptions.InvalidAccountException;
import com.nexusbank.service.NexusBankService;

import java.io.IOException;
import java.util.Scanner;

/**
 * Entry point for NEXUS BANK Java OOP Module 4 Backend.
 * Supports:
 * 1) Interactive Console + Multithreading Demo (--cli)
 * 2) Standalone HTTP REST API Server on port 8080 (default)
 */
public class Main {
    public static void main(String[] args) {
        System.out.println("====================================================");
        System.out.println("   NEXUS BANK - Smart Digital Banking (Java OOP)    ");
        System.out.println("====================================================");

        NexusBankService bankService = new NexusBankService();
        System.out.println("MySQL JDBC Connected: " + bankService.isMysqlConnected()
                + " (In-memory thread-safe ledger active)");

        boolean cliOnly = args.length > 0 && "--cli".equalsIgnoreCase(args[0]);

        if (!cliOnly) {
            try {
                NexusBankHttpServer httpServer = new NexusBankHttpServer(bankService, 8080);
                httpServer.start();
            } catch (IOException e) {
                System.err.println("Could not start HTTP server: " + e.getMessage());
            }
        }

        try {
            // Run immediate Module 4 Multithreading & Exception Handling verification
            System.out.println("\nRunning Module 4 Concurrent Transaction Simulation...");
            System.out.println(bankService.runConcurrentSimulation("NXB1001001"));
        } catch (InvalidAccountException e) {
            System.err.println("Simulation initialization error: " + e.getMessage());
        }

        if (cliOnly) {
            runInteractiveMenu(bankService);
        }
    }

    private static void runInteractiveMenu(NexusBankService bankService) {
        try (Scanner scanner = new Scanner(System.in)) {
            while (true) {
                System.out.println("\n--- NEXUS BANK CLI ---");
                System.out.println("1. View All Accounts");
                System.out.println("2. Run Multithreaded Simulation");
                System.out.println("3. View Notifications");
                System.out.println("4. Exit");
                System.out.print("Select option: ");
                String choice = scanner.nextLine().trim();

                switch (choice) {
                    case "1" -> bankService.getAllAccounts().forEach(acc ->
                            System.out.printf("%s | %s | $%.2f%n",
                                    acc.getAccountNumber(), acc.getCustomerName(), acc.getBalance()));
                    case "2" -> {
                        try {
                            System.out.println(bankService.runConcurrentSimulation("NXB1001001"));
                        } catch (InvalidAccountException e) {
                            System.err.println(e.getMessage());
                        }
                    }
                    case "3" -> bankService.getNotificationService().getAllNotifications().forEach(n ->
                            System.out.printf("[%s] %s - %s%n", n.getSeverity(), n.getTitle(), n.getMessage()));
                    case "4" -> {
                        System.out.println("Exiting Nexus Bank CLI.");
                        return;
                    }
                    default -> System.out.println("Invalid selection.");
                }
            }
        }
    }
}
