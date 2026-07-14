// auto-reload-comments.js - نظام التعليقات مع إعادة التحميل التلقائي
const COMMENTS_API = 'comments.php';
let currentComments = [];

// تحميل التعليقات
async function loadComments() {
    try {
        showLoading();
        
        const response = await fetch(COMMENTS_API);
        const data = await response.json();
        
        if (data.success) {
            currentComments = data.comments;
            displayComments(data.comments);
            console.log('✅ تم تحميل', data.comments.length, 'تعليق');
        } else {
            showError(data.message);
        }
    } catch (error) {
        showError('خطأ في الاتصال: ' + error.message);
    }
}

// إضافة تعليق جديد مع إعادة التحميل
async function addComment(event) {
    if (event) event.preventDefault();
    
    const nameInput = document.getElementById('commentName');
    const textInput = document.getElementById('commentText');
    
    const name = nameInput.value.trim();
    const text = textInput.value.trim();
    
    if (!name || !text) {
        alert('الرجاء إدخال الاسم والتعليق');
        return;
    }
    
    try {
        showLoading('جاري إضافة التعليق...');
        
        const response = await fetch(COMMENTS_API, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, text })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // مسح الحقول
            nameInput.value = '';
            textInput.value = '';
            
            // إعادة تحميل التعليقات بعد نجاح الإضافة
            console.log('✅ تمت الإضافة بنجاح، جاري إعادة التحميل...');
            loadComments();
            
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        showError('خطأ في إضافة التعليق: ' + error.message);
        loadComments(); // إعادة التحميل حتى في حالة الخطأ
    }
}

// عرض التعليقات
function displayComments(comments) {
    const container = document.getElementById('commentsContainer');
    if (!container) return;
    
    if (!comments || comments.length === 0) {
        container.innerHTML = `
            <div class="no-comments">
                <i class="fas fa-comment-slash"></i>
                <h3>لا توجد تعليقات بعد</h3>
                <p>كن أول من يعلق!</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <div class="comments-header">
            <h3><i class="fas fa-comments"></i> التعليقات (${comments.length})</h3>
            <button onclick="loadComments()" class="refresh-btn">
                <i class="fas fa-sync-alt"></i> تحديث
            </button>
        </div>
        <div class="comments-list">
    `;
    
    comments.forEach(comment => {
        html += `
            <div class="comment">
                <div class="comment-header">
                    <span class="comment-author">
                        <i class="fas fa-user"></i>
                        ${comment.name}
                    </span>
                    <span class="comment-date">
                        ${new Date(comment.date).toLocaleString('ar-EG')}
                    </span>
                </div>
                <div class="comment-content">
                    ${comment.text}
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// وظائف المساعدة
function showLoading(message = 'جاري تحميل التعليقات...') {
    const container = document.getElementById('commentsContainer');
    if (container) {
        container.innerHTML = `
            <div class="loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>${message}</p>
            </div>
        `;
    }
}

function showError(message) {
    const container = document.getElementById('commentsContainer');
    if (container) {
        container.innerHTML = `
            <div class="error">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>خطأ</h3>
                <p>${message}</p>
                <button onclick="loadComments()" class="retry-btn">
                    <i class="fas fa-redo"></i> إعادة المحاولة
                </button>
            </div>
        `;
    }
}

// إضافة CSS
function addStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .comments-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 10px;
        }
        
        .comments-header h3 {
            margin: 0;
            color: #2c3e50;
        }
        
        .refresh-btn, .retry-btn {
            background: #3498db;
            color: white;
            border: none;
            padding: 8px 15px;
            border-radius: 5px;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 5px;
        }
        
        .refresh-btn:hover, .retry-btn:hover {
            background: #2980b9;
        }
        
        .comment {
            background: white;
            padding: 20px;
            margin: 15px 0;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            border-left: 4px solid #2ecc71;
        }
        
        .comment-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            padding-bottom: 10px;
            border-bottom: 1px solid #eee;
        }
        
        .comment-author {
            font-weight: bold;
            color: #3498db;
        }
        
        .comment-date {
            color: #777;
            font-size: 0.9em;
        }
        
        .comment-content {
            line-height: 1.6;
            color: #333;
        }
        
        .loading, .error, .no-comments {
            text-align: center;
            padding: 40px;
            background: #f8f9fa;
            border-radius: 10px;
            margin: 20px 0;
        }
    `;
    document.head.appendChild(style);
}

// التهيئة
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 نظام التعليقات مع إعادة التحميل التلقائي');
    addStyles();
    loadComments();
});

// جعل الدوال متاحة globally
window.loadComments = loadComments;
window.addComment = addComment;

// Fix form event listener on page load
function setupFormEventListener() {
    console.log('🔧 Setting up form event listener...');
    
    const form = document.getElementById('commentForm');
    if (!form) {
        console.error('❌ Form not found for event listener setup');
        return false;
    }
    
    // Remove any existing event listeners
    const newForm = form.cloneNode(true);
    form.parentNode.replaceChild(newForm, form);
    
    // Add submit event listener
    newForm.addEventListener('submit', function(e) {
        e.preventDefault();
        console.log('✅ Form submit event captured');
        addComment();
    });
    
    console.log('✅ Form event listener setup complete');
    return true;
}

// Re-initialize the form on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 نظام التعليقات مع إعادة التحميل التلقائي');
    addStyles();
    loadComments();
    
    // Setup form event listener after a short delay
    setTimeout(setupFormEventListener, 1000);
});

// Also add a manual setup function
window.setupForm = setupFormEventListener;