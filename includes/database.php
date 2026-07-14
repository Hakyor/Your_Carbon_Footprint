<?php
class Database {
    private $db_file = 'carbon_footprint.db';
    private $pdo;

    public function __construct() {
        try {
            $this->pdo = new PDO('sqlite:' . $this->db_file);
            $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->initDatabase();
        } catch(PDOException $e) {
            die("Connection failed: " . $e->getMessage());
        }
    }

    private function initDatabase() {
        // إنشاء جدول المستخدمين إذا لم يكن موجوداً
        $this->pdo->exec("
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ");

        // إنشاء جدول النتائج إذا لم يكن موجوداً
        $this->pdo->exec("
            CREATE TABLE IF NOT EXISTS results (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                footprint REAL NOT NULL,
                transport INTEGER,
                electricity INTEGER,
                diet TEXT,
                date DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ");
    }

    public function getConnection() {
        return $this->pdo;
    }
}
?>