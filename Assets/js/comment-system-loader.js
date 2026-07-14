// تحميل مكون التعليقات
fetch('comments-component.html')
    .then(response => response.text())
    .then(data => {
        document.getElementById('comments-component').innerHTML = data;
    })
    .catch(error => {
        console.error('Error loading comments component:', error);
        document.getElementById('comments-component').innerHTML = `
            <div class="no-comments">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>تعذر تحميل التعليقات</h3>
                <p>حدث خطأ أثناء تحميل نظام التعليقات.</p>
            </div>
        `;
    });