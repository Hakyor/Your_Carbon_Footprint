<?php
require_once 'database.php';

class ExcelAutoUpdater {
    private $db;
    private $csvFile = 'carbon_data.csv';
    
    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->initDataFiles();
    }
    
    private function initDataFiles() {
        // Create file if it doesn't exist
        if (!file_exists($this->csvFile)) {
            $this->createNewCSVFile();
        }
    }
    
    private function createNewCSVFile() {
        // Create basic CSV content
        $csvContent = "CARBON FOOTPRINT DATA - " . date('Y-m-d H:i:s') . "\n\n";
        $csvContent .= "USERS\n";
        $csvContent .= "ID,Name,Email,Password,Created At\n";
        $csvContent .= "\nRESULTS\n";
        $csvContent .= "ID,User ID,User Name,Footprint (tons),Transport (km),Electricity (kWh),Diet,Date\n";
        
        file_put_contents($this->csvFile, $csvContent);
    }
    
    public function updateDataFiles() {
        // Get all data from database
        $users = $this->getAllUsers();
        $results = $this->getAllResults();
        
        // Update CSV file
        $this->writeDataToCSV($users, $results);
        
        return true;
    }
    
    private function getAllUsers() {
        $stmt = $this->db->query("SELECT * FROM users ORDER BY created_at DESC");
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    private function getAllResults() {
        $stmt = $this->db->query("
            SELECT r.*, u.name as user_name 
            FROM results r 
            LEFT JOIN users u ON r.user_id = u.id 
            ORDER BY r.date DESC
        ");
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    private function writeDataToCSV($users, $results) {
        $csvContent = "CARBON FOOTPRINT DATA - " . date('Y-m-d H:i:s') . "\n\n";
        
        // User data
        $csvContent .= "USERS\n";
        $csvContent .= "ID,Name,Email,Password,Created At\n";
        
        foreach ($users as $user) {
            $csvContent .= "{$user['id']},\"{$user['name']}\",{$user['email']},{$user['password']},{$user['created_at']}\n";
        }
        
        // Results data
        $csvContent .= "\nRESULTS\n";
        $csvContent .= "ID,User ID,User Name,Footprint (tons),Transport (km),Electricity (kWh),Diet,Date\n";
        
        foreach ($results as $result) {
            $csvContent .= "{$result['id']},{$result['user_id']},\"{$result['user_name']}\",{$result['footprint']},{$result['transport']},{$result['electricity']},{$result['diet']},{$result['date']}\n";
        }
        
        // Save as CSV file
        file_put_contents($this->csvFile, $csvContent);
        
        return true;
    }
    
    public function getDataStats() {
        $usersCount = $this->db->query("SELECT COUNT(*) as count FROM users")->fetch()['count'];
        $resultsCount = $this->db->query("SELECT COUNT(*) as count FROM results")->fetch()['count'];
        $avgFootprint = $this->db->query("SELECT AVG(footprint) as avg FROM results")->fetch()['avg'];
        
        return [
            'users_count' => $usersCount,
            'results_count' => $resultsCount,
            'avg_footprint' => round($avgFootprint, 2),
            'csv_exists' => file_exists($this->csvFile),
            'csv_size' => file_exists($this->csvFile) ? round(filesize($this->csvFile) / 1024, 2) : 0,
            'csv_modified' => file_exists($this->csvFile) ? date('Y-m-d H:i:s', filemtime($this->csvFile)) : 'Not found'
        ];
    }
}

// Update data files when this file is accessed directly
if (basename(__FILE__) == basename($_SERVER['SCRIPT_FILENAME'])) {
    $updater = new ExcelAutoUpdater();
    $updater->updateDataFiles();
    echo "Data files updated successfully!";
    exit;
}
?>