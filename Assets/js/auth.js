// auth.js - Authentication functions for login and registration

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (currentUser && window.location.pathname.includes('login.html')) {
        window.location.href = "Carbonfootprint1.html";
    }
    
    setupAuthEventListeners();
    addExportButton();
});

function setupAuthEventListeners() {
    // Login form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const errorMessage = document.getElementById('errorMessage');
            
            // Hide previous errors
            if (errorMessage) errorMessage.style.display = 'none';
            
            try {
                // استخدام التخزين المحلي بدلاً من PHP
                const users = JSON.parse(localStorage.getItem('carbon_footprint_users') || '[]');
                const user = users.find(u => u.email === email && u.password === password);
                
                if (user) {
                    // تخزين بيانات المستخدم (بدون كلمة المرور)
                    const userData = { 
                        id: user.id, 
                        name: user.name, 
                        email: user.email 
                    };
                    localStorage.setItem('currentUser', JSON.stringify(userData));
                    
                    // Show success message
                    const successMessage = document.getElementById('successMessage');
                    if (successMessage) {
                        successMessage.textContent = 'تم تسجيل الدخول بنجاح!';
                        successMessage.style.display = 'block';
                    }
                    
                    // Redirect to main page
                    setTimeout(() => {
                        window.location.href = "Carbonfootprint1.html";
                    }, 1000);
                } else {
                    throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة');
                }
            } catch (error) {
                if (errorMessage) {
                    errorMessage.textContent = error.message;
                    errorMessage.style.display = 'block';
                }
            }
        });
    }
    
    // Registration form submission
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const errorMessage = document.getElementById('errorMessage');
            const successMessage = document.getElementById('successMessage');
            
            // Hide previous messages
            if (errorMessage) errorMessage.style.display = 'none';
            if (successMessage) successMessage.style.display = 'none';
            
            try {
                // Validate fields
                if (!name || !email || !password || !confirmPassword) {
                    throw new Error('جميع الحقول مطلوبة');
                }
                
                // Validate email
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) {
                    throw new Error('صيغة البريد الإلكتروني غير صالحة');
                }
                
                // Validate password match
                if (password !== confirmPassword) {
                    throw new Error('كلمات المرور غير متطابقة');
                }
                
                // Validate password strength
                if (password.length < 6) {
                    throw new Error('يجب أن تكون كلمة المرور至少 6 أحرف');
                }
                
                // حفظ المستخدم في التخزين المحلي
                const users = JSON.parse(localStorage.getItem('carbon_footprint_users') || '[]');
                
                // Check if user already exists
                if (users.find(user => user.email === email)) {
                    throw new Error('هذا البريد الإلكتروني مسجل مسبقاً');
                }
                
                // Add new user
                const newUser = {
                    id: Date.now().toString(),
                    name: name,
                    email: email,
                    password: password,
                    createdAt: new Date().toISOString()
                };
                
                users.push(newUser);
                localStorage.setItem('carbon_footprint_users', JSON.stringify(users));
                
                // Store user data for current session (without password)
                const userData = { 
                    id: newUser.id, 
                    name: newUser.name, 
                    email: newUser.email 
                };
                localStorage.setItem('currentUser', JSON.stringify(userData));
                
                // Show success message
                if (successMessage) {
                    successMessage.textContent = 'تم إنشاء الحساب بنجاح!';
                    successMessage.style.display = 'block';
                }
                
                // Redirect to main page
                setTimeout(() => {
                    window.location.href = "Carbonfootprint1.html";
                }, 2000);
                
            } catch (error) {
                if (errorMessage) {
                    errorMessage.textContent = error.message;
                    errorMessage.style.display = 'block';
                }
            }
        });
    }
}

// Logout function
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = "login.html";
}

// Check authentication status
function checkAuth() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!currentUser) {
        window.location.href = "login.html";
    }
    return currentUser;
}

// Update authentication UI
function updateAuthUI() {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const authButton = document.getElementById('authButton');
    
    if (authButton) {
        if (user) {
            authButton.innerHTML = '<i class="fas fa-sign-out-alt"></i> تسجيل الخروج (' + user.name + ')';
            authButton.onclick = logout;
        } else {
            authButton.innerHTML = '<i class="fas fa-user"></i> تسجيل الدخول';
            authButton.onclick = function() {
                window.location.href = "login.html";
            };
        }
    }
}

// دالة لتصدير بيانات المستخدم
function exportUserData() {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (!user) {
        alert('يجب تسجيل الدخول أولاً');
        return;
    }
    
    // جلب البيانات من التخزين المحلي
    const userResults = JSON.parse(localStorage.getItem('user_carbon_results') || '[]');
    const userData = JSON.parse(localStorage.getItem('carbon_footprint_users') || '[]')
        .find(u => u.id === user.id);
    
    if (userResults.length === 0) {
        alert('لا توجد نتائج لحساب البصمة الكربونية');
        return;
    }
    
    // إنشاء محتوى CSV
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "نتائج البصمة الكربونية للمستخدم: " + user.name + "\n\n";
    csvContent += "تاريخ الحساب,مسافة المواصلات (كم),استهلاك الكهرباء (ك.و/س),نظام الغذاء,ساعات الطيران,نوع التدفئة,مستوى النفايات,عادات التسوق,البصمة الكربونية (طن)\n";
    
    userResults.forEach(result => {
        if (result.user_id === user.id) {
            csvContent += `${result.calculation_date},${result.transport_km},${result.electricity_kwh},${result.diet_type},${result.air_travel_hours},${result.heating_type},${result.waste_level},${result.shopping_habits},${result.total_footprint}\n`;
        }
    });
    
    // إنشاء رابط التحميل
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `بصمة_كربون_${user.name}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// أضف زر التصدير في واجهة المستخدم
function addExportButton() {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (user) {
        // ابحث عن مكان مناسب لإضافة زر التصدير، مثلاً في Carbonfootprint1.html
        const exportButton = document.getElementById('exportButton');
        if (exportButton) {
            exportButton.style.display = 'block';
            exportButton.onclick = exportUserData;
        }
    }
}