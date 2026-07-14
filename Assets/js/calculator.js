// calculator.js - دوال الآلة الحاسبة للبصمة الكربونية
// دالة لحساب البصمة الكربونية
function calculateFootprint() {
    // الحصول على القيم من النموذج
    const transport = parseInt(document.getElementById('transport').value) || 0;
    const electricity = parseInt(document.getElementById('electricity').value) || 0;
    const diet = document.getElementById('diet').value;
    const shopping = document.getElementById('shopping').value;
    const airTravel = parseInt(document.getElementById('airTravel').value) || 0;
    const heating = document.getElementById('heating').value;
    const waste = document.getElementById('waste').value;
    
    // حساب البصمة الكربونية
    let footprint = 0;
    
    // المواصلات (بالكيلومتر)
    footprint += transport * 52 * 0.25; // 0.25 كجم CO2 لكل كيلومتر في السنة
    
    // الكهرباء
    footprint += electricity * 12 * 0.5; // 0.5 كجم CO2 لكل كيلوواط/ساعة في الشهر
    
    // النظام الغذائي
    switch(diet) {
        case 'meatDaily':
            footprint += 2500;
            break;
        case 'meatSometimes':
            footprint += 1800;
            break;
        case 'vegetarian':
            footprint += 1500;
            break;
        case 'vegan':
            footprint += 1200;
            break;
    }
    
    // التسوق
    switch(shopping) {
        case 'frequentNew':
            footprint += 2000;
            break;
        case 'sometimesNew':
            footprint += 1500;
            break;
        case 'reuse':
            footprint += 1000;
            break;
        case 'minimalist':
            footprint += 500;
            break;
    }
    
    // السفر الجوي
    footprint += airTravel * 90; // 90 كجم CO2 لكل ساعة طيران
    
    // التدفئة
    switch(heating) {
        case 'naturalGas':
            footprint += 1500;
            break;
        case 'electricity':
            footprint += 1200;
            break;
        case 'solar':
            footprint += 300;
            break;
        case 'other':
            footprint += 1000;
            break;
    }
    
    // النفايات
    switch(waste) {
        case 'low':
            footprint += 500;
            break;
        case 'medium':
            footprint += 1000;
            break;
        case 'high':
            footprint += 2000;
            break;
    }
    
    // تحويل إلى أطنان وتقريب إلى منزلتين عشريتين
    const footprintInTons = (footprint / 1000).toFixed(2);
    
    // عرض النتيجة
    document.getElementById('carbonScore').textContent = footprintInTons + ' طن';
    document.getElementById('userComparison').textContent = footprintInTons + ' طن';
    
    // تحديث شريط التقدم
    const progressPercentage = Math.min((footprintInTons / 10) * 100, 100);
    document.getElementById('carbonProgress').style.width = progressPercentage + '%';
    
    // إنشاء التوصيات
    const recommendationsList = document.getElementById('recommendationsList');
    recommendationsList.innerHTML = '';
    
    const recommendations = [];
    
    if (transport > 100) {
        recommendations.push('حاول تقليل استخدام السيارة باستخدام المواصلات العامة أو مشاركة الرحلة مع الآخرين');
    }
    
    if (electricity > 200) {
        recommendations.push('استخدم أجهزة كهربائية موفرة للطاقة وأطفئ الأجهزة في وضع الاستعداد');
    }
    
    if (diet === 'meatDaily' || diet === 'meatSometimes') {
        recommendations.push('جرب تقليل استهلاك اللحوم وزيادة الوجبات النباتية في نظامك الغذائي');
    }
    
    if (shopping === 'frequentNew') {
        recommendations.push('قلل من شراء المنتجات الجديدة وركز على إعادة الاستخدام والتدوير');
    }
    
    if (airTravel > 5) {
        recommendations.push('حاول تقليل السفر الجوي أو تعويض انبعاثات الكربون من رحلاتك');
    }
    
    if (recommendations.length === 0) {
        recommendations.push('بصمتك الكربونية جيدة! استمر في الحفاظ على هذا المستوى');
    }
    
    recommendations.forEach(rec => {
        const li = document.createElement('li');
        li.innerHTML = `<i class="fas fa-check-circle"></i> ${rec}`;
        recommendationsList.appendChild(li);
    });
    
    // حفظ النتيجة في قاعدة البيانات
    saveCarbonResult(footprintInTons, transport, electricity, diet, airTravel, heating, waste, shopping);
    
    // إظهار قسم النتائج
    document.getElementById('resultSection').style.display = 'block';
    
    // التمرير إلى قسم النتائج
    document.getElementById('resultSection').scrollIntoView({ behavior: 'smooth' });
}

// دالة لحساب التوفير
function calculateSavings() {
    const monthlySpending = parseInt(document.getElementById('monthlySpending').value) || 0;
    
    if (monthlySpending > 0) {
        const potentialSavings = monthlySpending * 0.2; // تقدير توفير 20%
        document.getElementById('savingsResult').textContent = `يمكنك توفير حوالي ${potentialSavings.toLocaleString()} جنيه مصري شهرياً باتباع توصياتنا`;
    } else {
        document.getElementById('savingsResult').textContent = 'الرجاء إدخال قيمة صحيحة';
    }
}

// دالة لقبول التحدي
function acceptChallenge(challengeType) {
    alert(`تهانينا! لقد قبلت تحدي ${challengeType}. سنرسل لك تذكيراً خلال الأسبوع!`);
}

// دالة لمشاركة النتائج
function shareResults(platform) {
    const footprint = document.getElementById('carbonScore').textContent;
    let message = `حسبت بصمتي الكربونية باستخدام موقع "بصمتك الكربونية" ووجدت أنها ${footprint}. جربها بنفسك!`;
    
    let url = '';
    switch(platform) {
        case 'facebook':
            url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(message)}`;
            break;
        case 'twitter':
            url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(window.location.href)}`;
            break;
        case 'whatsapp':
            url = `https://wa.me/?text=${encodeURIComponent(message + ' ' + window.location.href)}`;
            break;
    }
    
    window.open(url, '_blank');
}

// دالة لحفظ نتائج البصمة الكربونية
function saveCarbonResult(footprint, transport, electricity, diet, airTravel, heating, waste, shopping) {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (user) {
        const resultData = {
            id: Date.now().toString(),
            user_id: user.id,
            calculation_date: new Date().toISOString(),
            transport_km: transport,
            electricity_kwh: electricity,
            diet_type: diet,
            air_travel_hours: airTravel || 0,
            heating_type: heating || '',
            waste_level: waste || '',
            shopping_habits: shopping || '',
            total_footprint: parseFloat(footprint),
            recommendations: generateRecommendations(footprint, transport, electricity, diet)
        };
        
        // حفظ في التخزين المحلي أولاً
        const localResults = JSON.parse(localStorage.getItem('user_carbon_results') || '[]');
        localResults.push(resultData);
        localStorage.setItem('user_carbon_results', JSON.stringify(localResults));
        
        // محاولة الحفظ في الملف JSON عبر PHP
        saveResultToJSON(resultData);
        
        console.log('تم حفظ نتيجتك محلياً');
    }
}

// دالة لإنشاء التوصيات
function generateRecommendations(footprint, transport, electricity, diet) {
    const recommendations = [];
    
    if (transport > 100) {
        recommendations.push('حاول تقليل استخدام السيارة باستخدام المواصلات العامة أو مشاركة الرحلة مع الآخرين');
    }
    
    if (electricity > 200) {
        recommendations.push('استخدم أجهزة كهربائية موفرة للطاقة وأطفئ الأجهزة في وضع الاستعداد');
    }
    
    if (diet === 'meatDaily' || diet === 'meatSometimes') {
        recommendations.push('جرب تقليل استهلاك اللحوم وزيادة الوجبات النباتية في نظامك الغذائي');
    }
    
    if (recommendations.length === 0) {
        recommendations.push('بصمتك الكربونية جيدة! استمر في الحفاظ على هذا المستوى');
    }
    
    return recommendations;
}

// دالة للحفظ في ملف JSON عبر PHP
function saveResultToJSON(resultData) {
    fetch('save_result.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(resultData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            console.log('تم حفظ النتيجة في ملف JSON');
        } else {
            console.error('فشل في حفظ النتيجة في ملف JSON:', data.message);
        }
    })
    .catch(error => {
        console.error('خطأ في الاتصال مع الخادم:', error);
    });
}