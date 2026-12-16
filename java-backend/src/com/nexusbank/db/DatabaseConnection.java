package com.nexusbank.db;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * JDBC connection helper for MySQL persistence.
 * Configure MYSQL_URL, MYSQL_USER, and MYSQL_PASSWORD environment variables
 * when connecting to a local or cloud MySQL server.
 */
public class DatabaseConnection {
    private static final String DEFAULT_URL = "jdbc:mysql://localhost:3306/nexus_bank?useSSL=false&serverTimezone=UTC";
    private static final String DEFAULT_USER = "root";
    private static final String DEFAULT_PASSWORD = "";

    public static Connection getConnection() throws SQLException {
        String url = System.getenv().getOrDefault("MYSQL_URL", DEFAULT_URL);
        String user = System.getenv().getOrDefault("MYSQL_USER", DEFAULT_USER);
        String password = System.getenv().getOrDefault("MYSQL_PASSWORD", DEFAULT_PASSWORD);
        return DriverManager.getConnection(url, user, password);
    }

    public static boolean isMySqlAvailable() {
        try (Connection conn = getConnection()) {
            return conn != null && !conn.isClosed();
        } catch (SQLException ex) {
            return false;
        }
    }
}
