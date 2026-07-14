// التحقق من إمكانية الكتابة على الملف
function isWritable($file) {
    if (!file_exists($file)) {
        return @touch($file) && @unlink($file);
    }
    
    return is_writable($file);
}

// في بداية السكريبت
if (!isWritable($commentsFile)) {
    echo json_encode([
        'success' => false,
        'message' => 'لا يمكن الكتابة على ملف التعليقات. يرجى ضبط الصلاحيات إلى 755 أو 777',
        'file' => $commentsFile,
        'permissions' => file_exists($commentsFile) ? substr(sprintf('%o', fileperms($commentsFile)), -4) : 'غير موجود'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}