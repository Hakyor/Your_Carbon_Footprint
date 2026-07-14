// main.js - Carbon Footprint Calculator - الملف الرئيسي
// Local Database Code - Embedded directly
class LocalDatabase {
    constructor() {
        this.usersKey = 'carbon_footprint_users';
        this.resultsKey = 'carbon_footprint_results';
        this.init();
    }

    init() {
        if (!localStorage.getItem(this.usersKey)) {
            localStorage.setItem(this.usersKey, JSON.stringify([]));
        }
        if (!localStorage.getItem(this.resultsKey)) {
            localStorage.setItem(this.resultsKey, JSON.stringify([]));
        }
    }

    addUser(userData) {
        const users = this.getUsers();
        if (users.find(user => user.email === userData.email)) {
            throw new Error('يوجد already حساب بهذا البريد الإلكتروني');
        }
        userData.id = Date.now().toString();
        userData.createdAt = new Date().toISOString();
        users.push(userData);
        localStorage.setItem(this.usersKey, JSON.stringify(users));
        return userData;
    }

    getUserByEmail(email) {
        const users = this.getUsers();
        return users.find(user => user.email === email);
    }

    getUserById(id) {
        const users = this.getUsers();
        return users.find(user => user.id === id);
    }

    getUsers() {
        return JSON.parse(localStorage.getItem(this.usersKey));
    }

    saveResult(resultData) {
        const results = this.getResults();
        resultData.id = Date.now().toString();
        resultData.date = new Date().toISOString();
        results.push(resultData);
        localStorage.setItem(this.resultsKey, JSON.stringify(results));
        return resultData;
    }

    getUserResults(userId) {
        const results = this.getResults();
        return results.filter(result => result.userId === userId);
    }

    getResults() {
        return JSON.parse(localStorage.getItem(this.resultsKey));
    }

    exportToCSV() {
        const users = this.getUsers();
        const results = this.getResults();
        
        let csvContent = "data:text/csv;charset=utf-8,";
        
        // Users CSV
        csvContent += "USERS\n";
        csvContent += "ID,Name,Email,Created At\n";
        users.forEach(user => {
            csvContent += `${user.id},${user.name},${user.email},${user.createdAt}\n`;
        });
        
        // Results CSV
        csvContent += "\nRESULTS\n";
        csvContent += "ID,User ID,Footprint (tons),Date,Transport,Electricity,Diet\n";
        results.forEach(result => {
            csvContent += `${result.id},${result.userId},${result.footprint},${result.date},${result.transport},${result.electricity},${result.diet}\n`;
        });
        
        return encodeURI(csvContent);
    }

    clearAllData() {
        localStorage.removeItem(this.usersKey);
        localStorage.removeItem(this.resultsKey);
        localStorage.removeItem('currentUser');
        this.init();
        alert('تم مسح جميع البيانات بنجاح');
    }
}

// Create global database instance
const localDB = new LocalDatabase();

// دالة لتبديل التبويبات
function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    event.currentTarget.classList.add('active');
    document.getElementById(tabName + '-tab').classList.add('active');
}

// إدارة حالة المصادقة
function handleAuth() {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (user) {
        // إذا كان المستخدم مسجلاً، قم بتسجيل الخروج
        localStorage.removeItem('currentUser');
        window.location.reload();
    } else {
        // إذا لم يكن المستخدم مسجلاً، انتقل إلى صفحة تسجيل الدخول
        window.location.href = "login.html";
    }
}

// تحديث واجهة المستخدم بناءً على حالة المصادقة
function updateAuthUI() {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const authButton = document.getElementById('authButton');
    
    if (user) {
        // المستخدم مسجل الدخول
        authButton.innerHTML = '<i class="fas fa-sign-out-alt"></i> تسجيل الخروج (' + user.name + ')';
    } else {
        // لا يوجد مستخدم مسجل
        authButton.innerHTML = '<i class="fas fa-user"></i> تسجيل الدخول';
    }
}

// حفظ نتائج البصمة الكربونية
function saveCarbonResult(footprint, transport, electricity, diet) {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (user) {
        const resultData = {
            userId: user.id,
            footprint: footprint,
            transport: transport,
            electricity: electricity,
            diet: diet
        };
        
        localDB.saveResult(resultData);
        console.log('تم حفظ نتيجتك في قاعدة البيانات المحلية');
        
        // محاولة الحفظ في قاعدة البيانات PHP إذا كان المستخدم مسجلاً
        saveCarbonResultToPHP(footprint, transport, electricity, diet);
    } else {
        // حفظ للزوار في localStorage فقط
        const resultData = {
            userId: 'guest',
            footprint: footprint,
            transport: transport,
            electricity: electricity,
            diet: diet
        };
        
        localDB.saveResult(resultData);
        console.log('تم حفظ نتيجتك محلياً (زائر)');
    }
}

// دالة لحفظ النتائج في قاعدة البيانات PHP
function saveCarbonResultToPHP(footprint, transport, electricity, diet) {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (user && user.id) {
        fetch('results.php?action=saveResult', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: user.id,
                footprint: footprint,
                transport: transport,
                electricity: electricity,
                diet: diet
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                console.log('تم حفظ نتيجتك في قاعدة البيانات PHP');
            } else {
                console.error('فشل في حفظ النتيجة في PHP:', data.message);
            }
        })
        .catch(error => {
            console.error('خطأ في الاتصال مع الخادم:', error);
        });
    }
}

// دالة للتحقق من اتصال PHP
function checkPHPConnection() {
    return fetch('users.php?action=getUser', {
        method: 'GET'
    })
    .then(response => response.ok)
    .catch(error => false);
}

// تهيئة الصفحة عند التحميل
window.onload = function() {
    updateAuthUI();
    
    // التحقق من اتصال PHP وتحديث واجهة المستخدم وفقاً لذلك
    checkPHPConnection().then(phpConnected => {
        if (phpConnected) {
            console.log('اتصال PHP نشط');
            // تحديث الأزرار لاستخدام PHP بدلاً من localStorage
            const exportBtn = document.querySelector('button[onclick="exportData()"]');
            const clearBtn = document.querySelector('button[onclick="clearAllData()"]');
            
            if (exportBtn) exportBtn.setAttribute('onclick', 'exportDataPHP()');
            if (clearBtn) clearBtn.setAttribute('onclick', 'clearAllDataPHP()');
        } else {
            console.log('اتصال PHP غير متوفر، استخدام التخزين المحلي');
        }
    });
    
    // تحميل الصور بشكل ديناميكي لتفادي أخطاء تحميل الصور
    const presidentImage = document.getElementById('presidentImage');
    if (presidentImage) {
        presidentImage.onerror = function() {
            this.src = 'https://via.placeholder.com/400x300?text=صورة+الرئيس';
        };
        if (!presidentImage.src || presidentImage.src.includes('undefined')) {
            presidentImage.src = presidentImage.getAttribute('data-src') || 'Assets/img/1.jpeg';
        }
    }
    
    // تحميل الصور الأخرى
    document.querySelectorAll('.effort-image img').forEach(img => {
        img.onerror = function() {
            this.src = 'https://via.placeholder.com/300x200?text=صورة+المشروع';
        };
        if (!img.src || img.src.includes('undefined')) {
            const dataSrc = img.getAttribute('data-src');
            if (dataSrc) {
                img.src = dataSrc;
            }
        }
    });
};

// دالة للعرض المتحرك للعناصر عند التمرير
function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // مراقبة العناصر لإضافة animation عند ظهورها
    document.querySelectorAll('.card, .feature-card, .effort-card').forEach(el => {
        observer.observe(el);
    });
}

// تهيئة animations عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', initScrollAnimations);

// إضافة styles للـ animations
const style = document.createElement('style');
style.textContent = `
    .card, .feature-card, .effort-card {
        opacity: 0;
        transform: translateY(20px);
        transition: opacity 0.6s ease, transform 0.6s ease;
    }
    
    .animate-in {
        opacity: 1;
        transform: translateY(0);
    }
    
    @media (prefers-reduced-motion: reduce) {
        .card, .feature-card, .effort-card {
            transition: none;
            opacity: 1;
            transform: none;
        }
    }
`;
document.head.appendChild(style);

// دالة لتصدير البيانات
function exportData() {
    const csvData = localDB.exportToCSV();
    const link = document.createElement('a');
    link.href = csvData;
    link.download = 'carbon_footprint_data.csv';
    link.click();
}

// دالة لمسح جميع البيانات
function clearAllData() {
    if (confirm('هل أنت متأكد أنك تريد مسح جميع البيانات؟ لا يمكن التراجع عن هذا الإجراء.')) {
        localDB.clearAllData();
        window.location.reload();
    }
}

// دالة لتصدير البيانات من PHP
function exportDataPHP() {
    fetch('results.php?action=exportCSV', {
        method: 'GET'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            window.location.href = 'results.php?action=downloadExport&filename=' + data.filename;
        } else {
            alert('فشل في تصدير البيانات: ' + data.message);
        }
    })
    .catch(error => {
        console.error('خطأ في الاتصال مع الخادم:', error);
        alert('فشل في تصدير البيانات. تأكد من اتصال الخادم.');
    });
}

// دالة لمسح جميع البيانات من PHP
function clearAllDataPHP() {
    if (confirm('هل أنت متأكد أنك تريد مسح جميع البيانات؟ لا يمكن التراجع عن هذا الإجراء.')) {
        fetch('results.php?action=clearData', {
            method: 'GET'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('تم مسح جميع البيانات بنجاح');
                window.location.reload();
            } else {
                alert('فشل في مسح البيانات: ' + data.message);
            }
        })
        .catch(error => {
            console.error('خطأ في الاتصال مع الخادم:', error);
            alert('فشل في مسح البيانات. تأكد من اتصال الخادم.');
        });
    }
}

// دالة لتصدير جميع البيانات
function exportAllData() {
    // جلب جميع البيانات من التخزين المحلي
    const users = JSON.parse(localStorage.getItem('carbon_footprint_users') || '[]');
    const results = JSON.parse(localStorage.getItem('user_carbon_results') || '[]');
    
    if (users.length === 0 && results.length === 0) {
        alert('لا توجد بيانات للتصدير');
        return;
    }
    
    // إنشاء محتوى CSV
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // بيانات المستخدمين
    csvContent += "المستخدمين\n";
    csvContent += "ID,الاسم,البريد الإلكتروني,تاريخ التسجيل\n";
    users.forEach(user => {
        csvContent += `${user.id},${user.name},${user.email},${user.createdAt}\n`;
    });
    
    // بيانات النتائج
    csvContent += "\nنتائج البصمة الكربونية\n";
    csvContent += "ID,معرف المستخدم,تاريخ الحساب,مسافة المواصلات (كم),استهلاك الكهرباء (ك.و/س),نظام الغذاء,ساعات الطيران,نوع التدفئة,مستوى النفايات,عادات التسوق,البصمة الكربونية (طن)\n";
    
    results.forEach(result => {
        csvContent += `${result.id},${result.user_id},${result.calculation_date},${result.transport_km},${result.electricity_kwh},${result.diet_type},${result.air_travel_hours},${result.heating_type},${result.waste_level},${result.shopping_habits},${result.total_footprint}\n`;
    });
    
    // إنشاء رابط التحميل
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `جميع_بيانات_البصمة_الكربونية_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// أضف زر التصدير الشامل لواجهة الإدارة
function addAdminExportButton() {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    // فقط للمستخدمين المسجلين
    if (user) {
        const adminButton = document.getElementById('adminExportButton');
        if (adminButton) {
            adminButton.style.display = 'block';
            adminButton.onclick = exportAllData;
        }
    }
}

// استدع هذه الدالة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    addAdminExportButton();
});



// في نهاية main.js أضف:

// نظام التعليقات
function loadComments() {
    const comments = JSON.parse(localStorage.getItem('website_comments') || '[]');
    const container = document.getElementById('commentsContainer');
    
    if (!container) return;
    
    if (comments.length === 0) {
        container.innerHTML = '<p>لا توجد تعليقات بعد. كن أول من يعلق!</p>';
        return;
    }
    
    container.innerHTML = '';
    comments.forEach(comment => {
        const commentEl = document.createElement('div');
        commentEl.className = 'comment';
        commentEl.innerHTML = `
            <div class="comment-header">
                <span class="comment-author">${comment.name}</span>
                <span class="comment-date">${comment.date}</span>
            </div>
            <div class="comment-content">${comment.text}</div>
        `;
        container.appendChild(commentEl);
    });
}

function addComment(name, text) {
    const comments = JSON.parse(localStorage.getItem('website_comments') || '[]');
    
    const newComment = {
        id: Date.now(),
        name: name,
        text: text,
        date: new Date().toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    };
    
    comments.unshift(newComment);
    localStorage.setItem('website_comments', JSON.stringify(comments));
    
    loadComments();
}

// تهيئة نظام التعليقات عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // تهيئة نظام التعليقات إذا كان موجوداً في الصفحة
    if (document.getElementById('commentForm')) {
        document.getElementById('commentForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('commentName').value;
            const text = document.getElementById('commentText').value;
            
            if (!name || !text) {
                alert('الرجاء填写 الاسم والتعليق');
                return;
            }
            
            addComment(name, text);
            this.reset();
        });
        
        loadComments();
    }
});

// نظام التعليقات باستخدام PHP
const COMMENTS_API = 'comments.php';

// تحميل التعليقات من الخادم
async function loadComments() {
    const container = document.getElementById('commentsContainer');
    if (!container) return;
    
    try {
        const response = await fetch(COMMENTS_API);
        const data = await response.json();
        
        if (data.success) {
            displayComments(data.comments);
        } else {
            container.innerHTML = '<p>حدث خطأ في تحميل التعليقات</p>';
        }
    } catch (error) {
        console.error('Error loading comments:', error);
        container.innerHTML = '<p>لا يمكن تحميل التعليقات. تأكد من اتصال الخادم.</p>';
    }
}

// عرض التعليقات
function displayComments(comments) {
    const container = document.getElementById('commentsContainer');
    
    if (!comments || comments.length === 0) {
        container.innerHTML = '<p>لا توجد تعليقات بعد. كن أول من يعلق!</p>';
        return;
    }
    
    // ترتيب التعليقات من الأحدث إلى الأقدم
    comments.sort((a, b) => b.timestamp - a.timestamp);
    
    container.innerHTML = '';
    comments.forEach(comment => {
        const commentEl = document.createElement('div');
        commentEl.className = 'comment';
        commentEl.innerHTML = `
            <div class="comment-header">
                <span class="comment-author">${comment.name}</span>
                <span class="comment-date">${formatDate(comment.date)}</span>
            </div>
            <div class="comment-content">${comment.text}</div>
        `;
        container.appendChild(commentEl);
    });
}

// تنسيق التاريخ
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// إضافة تعليق جديد
async function addComment(name, text) {
    try {
        const response = await fetch(COMMENTS_API, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: name,
                text: text
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadComments(); // إعادة تحميل التعليقات
            return true;
        } else {
            alert('فشل في إضافة التعليق: ' + (data.message || 'حدث خطأ'));
            return false;
        }
    } catch (error) {
        console.error('Error adding comment:', error);
        alert('لا يمكن إضافة التعليق. تأكد من اتصال الخادم.');
        return false;
    }
}

// تهيئة نظام التعليقات
function initCommentsSystem() {
    const commentForm = document.getElementById('commentForm');
    
    if (commentForm) {
        commentForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const name = document.getElementById('commentName').value;
            const text = document.getElementById('commentText').value;
            
            if (!name || !text) {
                alert('الرجاء إدخال الاسم والتعليق');
                return;
            }
            
            const success = await addComment(name, text);
            if (success) {
                this.reset();
            }
        });
    }
    
    loadComments();
}

// استدعاء التهيئة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    initCommentsSystem();
});