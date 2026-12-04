<?php

header("Content-Type: application/json");

$host = getenv("DB_HOST") ?: "localhost";
$dbname = getenv("DB_NAME") ?: "YOUR_DATABASE_NAME";
$username = getenv("DB_USER") ?: "YOUR_DATABASE_USERNAME";
$password = getenv("DB_PASSWORD") ?: "YOUR_DATABASE_PASSWORD";

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    echo json_encode([
        "success" => true,
        "message" => "Database connected successfully"
    ]);

} catch (PDOException $e) {
    error_log("MYSQL ERROR: " . $e->getMessage());
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Database connection failed"
    ]);
}
