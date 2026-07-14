<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// محاكاة قاعدة البيانات باستخدام ملف JSON
$dataFile = 'users_data.json';

// تحميل البيانات من الملف
function loadData() {
    global $dataFile;
    if (!file_exists($dataFile)) {
        file_put_contents($dataFile, json_encode(['users' => []]));
    }
    return json_decode(file_get_contents($dataFile), true);
}

// حفظ البيانات إلى الملف
function saveData($data) {
    global $dataFile;
    file_put_contents($dataFile, json_encode($data, JSON_PRETTY_PRINT));
}

// معالجة طلبات التسجيل
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_GET['action'])) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    try {
        switch ($_GET['action']) {
            case 'register':
                if (empty($input['name']) || empty($input['email']) || empty($input['password'])) {
                    echo json_encode([
                        'success' => false,
                        'message' => 'جميع الحقول مطلوبة'
                    ]);
                    exit;
                }
                
                if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
                    echo json_encode([
                        'success' => false,
                        'message' => 'صيغة البريد الإلكتروني غير صالحة'
                    ]);
                    exit;
                }
                
                if (strlen($input['password']) < 6) {
                    echo json_encode([
                        'success' => false,
                        'message' => 'كلمة المرور يجب أن تكون至少 6 أحرف'
                    ]);
                    exit;
                }
                
                $data = loadData();
                
                // التحقق إذا كان المستخدم موجود مسبقاً
                foreach ($data['users'] as $user) {
                    if ($user['email'] === $input['email']) {
                        echo json_encode([
                            'success' => false,
                            'message' => 'هذا البريد الإلكتروني مسجل مسبقاً'
                        ]);
                        exit;
                    }
                }
                
                // إضافة المستخدم الجديد
                $newUser = [
                    'id' => uniqid(),
                    'name' => $input['name'],
                    'email' => $input['email'],
                    'password' => $input['password'], // في تطبيق حقيقي، يجب تشفير كلمة المرور
                    'created_at' => date('Y-m-d H:i:s')
                ];
                
                $data['users'][] = $newUser;
                saveData($data);
                
                // إرجاع البيانات بدون كلمة المرور
                unset($newUser['password']);
                
                echo json_encode([
                    'success' => true,
                    'message' => 'تم إنشاء الحساب بنجاح',
                    'user' => $newUser,
                    'redirect' => 'Carbonfootprint1.html'
                ]);
                break;
                
            case 'login':
                if (empty($input['email']) || empty($input['password'])) {
                    echo json_encode([
                        'success' => false,
                        'message' => 'البريد الإلكتروني وكلمة المرور مطلوبان'
                    ]);
                    exit;
                }
                
                $data = loadData();
                $userFound = false;
                
                foreach ($data['users'] as $user) {
                    if ($user['email'] === $input['email'] && $user['password'] === $input['password']) {
                        $userFound = true;
                        
                        // إرجاع البيانات بدون كلمة المرور
                        unset($user['password']);
                        
                        echo json_encode([
                            'success' => true,
                            'message' => 'تم تسجيل الدخول بنجاح',
                            'user' => $user,
                            'redirect' => 'Carbonfootprint1.html'
                        ]);
                        exit;
                    }
                }
                
                if (!$userFound) {
                    echo json_encode([
                        'success' => false,
                        'message' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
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
} else {
    echo json_encode([
        'success' => false,
        'message' => 'طلب غير مدعوم'
    ]);
}
?>