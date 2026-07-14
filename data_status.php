<?php
require_once 'includes/database.php';

// التحقق من وجود ملف Excel
$excelExists = file_exists('carbon_data.xlsx');
$csvExists = file_exists('carbon_data.csv');

// الحصول على إحصائيات البيانات
$database = new Database();
$db = $database->getConnection();

$usersCount = $db->query("SELECT COUNT(*) as count FROM users")->fetch()['count'];
$resultsCount = $db->query("SELECT COUNT(*) as count FROM results")->fetch()['count'];

// تحديث ملف Excel إذا طلب المستخدم
if (isset($_GET['update'])) {
    require_once 'ExcelAutoUpdater.php';
    $updater = new ExcelAutoUpdater();
    $updater->updateExcelFile();
    header("Location: data_status.php?updated=1");
    exit;
}
?>

<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <title>حالة البيانات</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .status { padding: 20px; margin: 10px 0; border-radius: 5px; }
        .success { background-color: #d4edda; color: #155724; }
        .warning { background-color: #fff3cd; color: #856404; }
        .info { background-color: #d1ecf1; color: #0c5460; }
    </style>
</head>
<body>
    <h1>حالة بيانات البصمة الكربونية</h1>
    
    <div class="status info">
        <h3>إحصائيات قاعدة البيانات:</h3>
        <p>عدد المستخدمين: <?php echo $usersCount; ?></p>
        <p>عدد النتائج: <?php echo $resultsCount; ?></p>
    </div>
    
    <div class="status <?php echo $excelExists ? 'success' : 'warning'; ?>">
        <h3>ملف Excel:</h3>
        <p>حالة الملف: <?php echo $excelExists ? 'موجود' : 'غير موجود'; ?></p>
        <?php if ($excelExists): ?>
            <p>آخر تعديل: <?php echo date('Y-m-d H:i:s', filemtime('carbon_data.xlsx')); ?></p>
            <p>الحجم: <?php echo round(filesize('carbon_data.xlsx') / 1024, 2); ?> KB</p>
            <p><a href="carbon_data.xlsx" download>تحميل ملف Excel</a></p>
        <?php endif; ?>
    </div>
    
    <div class="status <?php echo $csvExists ? 'success' : 'warning'; ?>">
        <h3>ملف CSV (نسخة احتياطية):</h3>
        <p>حالة الملف: <?php echo $csvExists ? 'موجود' : 'غير موجود'; ?></p>
        <?php if ($csvExists): ?>
            <p>آخر تعديل: <?php echo date('Y-m-d H:i:s', filemtime('carbon_data.csv')); ?></p>
            <p>الحجم: <?php echo round(filesize('carbon_data.csv') / 1024, 2); ?> KB</p>
            <p><a href="carbon_data.csv" download>تحميل ملف CSV</a></p>
        <?php endif; ?>
    </div>
    
    <p>
        <a href="data_status.php?update=1">تحديث ملفات البيانات الآن</a>
    </p>
    
    <?php if (isset($_GET['updated'])): ?>
        <div class="status success">
            تم تحديث ملفات البيانات بنجاح!
        </div>
    <?php endif; ?>
</body>
</html>