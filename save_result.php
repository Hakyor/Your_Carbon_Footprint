<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// قراءة البيانات المرسلة
$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    echo json_encode(['success' => false, 'message' => 'لا توجد بيانات']);
    exit;
}

// تحميل البيانات الحالية
$dataFile = 'users_data.json';
$data = json_decode(file_get_contents($dataFile), true);

// إضافة النتيجة الجديدة
$data['carbon_results'][] = $input;

// تحديث الإحصائيات
$data['statistics']['total_calculations'] = count($data['carbon_results']);
$data['statistics']['last_updated'] = date('Y-m-d H:i:s');

// حساب متوسط البصمة الكربونية
$totalFootprint = 0;
foreach ($data['carbon_results'] as $result) {
    $totalFootprint += $result['total_footprint'];
}
$data['statistics']['average_footprint'] = round($totalFootprint / count($data['carbon_results']), 2);

// حفظ البيانات المحدثة
file_put_contents($dataFile, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

echo json_encode(['success' => true, 'message' => 'تم حفظ البيانات بنجاح']);
?>