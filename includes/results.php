<?php
require_once 'database.php';

class ResultManager {
    private $db;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
    }

    public function saveResult($userId, $footprint, $transport, $electricity, $diet) {
        $stmt = $this->db->prepare("
            INSERT INTO results (user_id, footprint, transport, electricity, diet) 
            VALUES (:user_id, :footprint, :transport, :electricity, :diet)
        ");

        $stmt->bindParam(':user_id', $userId);
        $stmt->bindParam(':footprint', $footprint);
        $stmt->bindParam(':transport', $transport);
        $stmt->bindParam(':electricity', $electricity);
        $stmt->bindParam(':diet', $diet);

        if ($stmt->execute()) {
            // بعد حفظ النتيجة، قم بتحديث ملف البيانات
            $this->updateDataFiles();
            return true;
        }
        
        return false;
    }

    public function getUserResults($userId) {
        $stmt = $this->db->prepare("
            SELECT * FROM results 
            WHERE user_id = :user_id 
            ORDER BY date DESC
        ");
        
        $stmt->bindParam(':user_id', $userId);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getAllResults() {
        $stmt = $this->db->query("
            SELECT r.*, u.name, u.email 
            FROM results r 
            LEFT JOIN users u ON r.user_id = u.id 
            ORDER BY r.date DESC
        ");
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function exportToCSV() {
        // الحصول على جميع البيانات
        $usersStmt = $this->db->query("SELECT * FROM users");
        $users = $usersStmt->fetchAll(PDO::FETCH_ASSOC);
        
        $results = $this->getAllResults();
        
        // إنشاء محتوى CSV
        $csvContent = "USERS\n";
        $csvContent .= "ID,Name,Email,Password,Created At\n";
        
        foreach ($users as $user) {
            $csvContent .= "{$user['id']},\"{$user['name']}\",{$user['email']},{$user['password']},{$user['created_at']}\n";
        }
        
        $csvContent .= "\nRESULTS\n";
        $csvContent .= "ID,User ID,User Name,User Email,Footprint (tons),Date,Transport,Electricity,Diet\n";
        
        foreach ($results as $result) {
            $csvContent .= "{$result['id']},{$result['user_id']},\"{$result['name']}\",{$result['email']},{$result['footprint']},{$result['date']},{$result['transport']},{$result['electricity']},{$result['diet']}\n";
        }
        
        // حفظ الملف
        $filename = 'carbon_footprint_export_' . date('Y-m-d_His') . '.csv';
        file_put_contents($filename, $csvContent);
        
        return $filename;
    }

    public function clearAllData() {
        $this->db->exec("DELETE FROM results");
        $this->db->exec("DELETE FROM users");
        
        // بعد مسح البيانات، قم بتحديث ملف البيانات
        $this->updateDataFiles();
        
        return true;
    }

    private function updateDataFiles() {
        // تحديث ملف البيانات بعد أي عملية ناجحة
        require_once 'ExcelAutoUpdater.php';
        $updater = new ExcelAutoUpdater();
        $updater->updateDataFiles();
    }
}

// معالجة طلبات API
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$resultManager = new ResultManager();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_GET['action'])) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    try {
        switch ($_GET['action']) {
            case 'saveResult':
                if (empty($input['user_id']) || empty($input['footprint'])) {
                    echo json_encode([
                        'success' => false,
                        'message' => 'بيانات غير كافية'
                    ]);
                    exit;
                }
                
                $transport = $input['transport'] ?? 0;
                $electricity = $input['electricity'] ?? 0;
                $diet = $input['diet'] ?? '';
                
                if ($resultManager->saveResult($input['user_id'], $input['footprint'], $transport, $electricity, $diet)) {
                    echo json_encode([
                        'success' => true,
                        'message' => 'تم حفظ النتيجة بنجاح'
                    ]);
                } else {
                    echo json_encode([
                        'success' => false,
                        'message' => 'فشل في حفظ النتيجة'
                    ]);
                }
                break;
                
            case 'exportCSV':
                $filename = $resultManager->exportToCSV();
                echo json_encode([
                    'success' => true,
                    'message' => 'تم تصدير البيانات بنجاح',
                    'filename' => $filename
                ]);
                break;
                
            case 'clearData':
                if ($resultManager->clearAllData()) {
                    echo json_encode([
                        'success' => true,
                        'message' => 'تم مسح جميع البيانات بنجاح'
                    ]);
                } else {
                    echo json_encode([
                        'success' => false,
                        'message' => 'فشل في مسح البيانات'
                    ]);
                }
                break;
                
            default:
                echo json_encode([
                    'success' => false,
                    'message' => 'إجراء غير معروف'
                ]);
        }
    } catch (Exception $e) {
        echo json_encode([
            'success' => false,
            'message' => $e->getMessage()
        ]);
    }
} else if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['action'])) {
    switch ($_GET['action']) {
        case 'getUserResults':
            if (isset($_GET['user_id'])) {
                $results = $resultManager->getUserResults($_GET['user_id']);
                echo json_encode([
                    'success' => true,
                    'results' => $results
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'معرف المستخدم مطلوب'
                ]);
            }
            break;
            
        case 'getAllResults':
            $results = $resultManager->getAllResults();
            echo json_encode([
                'success' => true,
                'results' => $results
            ]);
            break;
            
        case 'downloadExport':
            if (isset($_GET['filename']) && file_exists($_GET['filename'])) {
                header('Content-Type: text/csv');
                header('Content-Disposition: attachment; filename="' . basename($_GET['filename']) . '"');
                readfile($_GET['filename']);
                exit;
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'الملف غير موجود'
                ]);
            }
            break;
            
        default:
            echo json_encode([
                'success' => false,
                'message' => 'إجراء غير معروف'
            ]);
    }
} else {
    echo json_encode([
        'success' => false,
        'message' => 'طلب غير مدعوم'
    ]);
}
?>