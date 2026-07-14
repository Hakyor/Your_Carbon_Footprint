<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// تمكين عرض الأخطاء للتdebug
error_reporting(E_ALL);
ini_set('display_errors', 1);

// ملف تخزين التعليقات
$commentsFile = 'comments_data.json';

// تأكد من وجود الملف
if (!file_exists($commentsFile)) {
    file_put_contents($commentsFile, '[]');
    chmod($commentsFile, 0666);
}

// دالة لتحميل التعليقات
function loadComments() {
    global $commentsFile;
    
    if (!file_exists($commentsFile)) {
        return [];
    }
    
    $content = file_get_contents($commentsFile);
    if (empty($content)) {
        return [];
    }
    
    $comments = json_decode($content, true);
    return is_array($comments) ? $comments : [];
}

// دالة لحفظ التعليقات
function saveComments($comments) {
    global $commentsFile;
    
    // تأكد أن الملف قابل للكتابة
    if (!is_writable($commentsFile)) {
        chmod($commentsFile, 0666);
    }
    
    $result = file_put_contents($commentsFile, json_encode($comments, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    return $result !== false;
}

// معالجة طلبات OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// معالجة طلبات GET - جلب التعليقات
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $comments = loadComments();
        
        // ترتيب التعليقات من الأحدث إلى الأقدم
        usort($comments, function($a, $b) {
            return ($b['timestamp'] ?? 0) - ($a['timestamp'] ?? 0);
        });
        
        echo json_encode([
            'success' => true,
            'comments' => $comments,
            'count' => count($comments),
            'file' => $commentsFile,
            'writable' => is_writable($commentsFile)
        ], JSON_UNESCAPED_UNICODE);
        
    } catch (Exception $e) {
        echo json_encode([
            'success' => false,
            'message' => 'خطأ في تحميل التعليقات',
            'error' => $e->getMessage()
        ], JSON_UNESCAPED_UNICODE);
    }
    exit;
}

// معالجة طلبات POST - إضافة تعليق جديد
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        // الحصول على البيانات
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input && !empty($_POST)) {
            $input = $_POST;
        }
        
        if (empty($input['name']) || empty($input['text'])) {
            echo json_encode([
                'success' => false,
                'message' => 'الاسم والتعليق مطلوبان'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }
        
        // تحميل التعليقات الحالية
        $comments = loadComments();
        
        // إضافة التعليق الجديد
        $newComment = [
            'id' => uniqid() . '_' . time(),
            'name' => htmlspecialchars(trim($input['name'])),
            'text' => htmlspecialchars(trim($input['text'])),
            'date' => date('Y-m-d H:i:s'),
            'timestamp' => time(),
            'likes' => 0
        ];
        
        array_unshift($comments, $newComment);
        
        // حفظ التعليقات
        if (saveComments($comments)) {
            echo json_encode([
                'success' => true,
                'message' => 'تم إضافة التعليق بنجاح',
                'comment' => $newComment
            ], JSON_UNESCAPED_UNICODE);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'فشل في حفظ التعليق - تحقق من صلاحيات الملف'
            ], JSON_UNESCAPED_UNICODE);
        }
        
    } catch (Exception $e) {
        echo json_encode([
            'success' => false,
            'message' => 'خطأ في إضافة التعليق',
            'error' => $e->getMessage()
        ], JSON_UNESCAPED_UNICODE);
    }
    exit;
}

// طلب غير معروف
echo json_encode([
    'success' => false,
    'message' => 'طلب غير معروف'
], JSON_UNESCAPED_UNICODE);
?>