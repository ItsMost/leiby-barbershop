/* ==========================================
   صالون حلاقة الليبي - المنطق البرمجي (JavaScript)
   المطور: إسلام الليبي
   ========================================== */

// 1. قاعدة بيانات الخدمات
const servicesData = [
    {
        id: 'hair-cut',
        title: 'قص شعر كلاسيكي / عصري',
        description: 'قص شعر احترافي وتصفيفه بما يناسب شكل وجهك مع غسيل خفيف للشعر.',
        price: 150,
        duration: 30,
        category: 'hair',
        icon: 'fa-scissors'
    },
    {
        id: 'beard-trim',
        title: 'تحديد وتشذيب اللحية بالشفره',
        description: 'تشذيب اللحية وتحديدها بدقة متناهية مع استخدام فوطة ساخنة ومرطب فاخر.',
        price: 100,
        duration: 20,
        category: 'hair',
        icon: 'fa-razor' // generic fallbacks or custom styling
    },
    {
        id: 'hair-beard-pkg',
        title: 'باقة الشعر واللحية الكلاسيكية',
        description: 'قص وتصميم الشعر مع تحديد اللحية بدقة واستخدام مرطبات مخصصة للبشرة والشعر.',
        price: 220,
        duration: 45,
        category: 'hair',
        icon: 'fa-user-tie'
    },
    {
        id: 'steam-facial',
        title: 'تنظيف بشرة بالبخار والماسك',
        description: 'جلسة بخار دافئ لفتح المسام مع تنظيف عميق للبشرة وماسك طمي مغذٍ لإزالة الشوائب.',
        price: 120,
        duration: 30,
        category: 'care',
        icon: 'fa-spray-can-sparkles'
    },
    {
        id: 'blackmask-facial',
        title: 'ماسك الفحم للرؤوس السوداء',
        description: 'تقشير وتنظيف خلايا الجلد الميتة وتخليص البشرة من الرؤوس السوداء والزيوت الزائدة.',
        price: 80,
        duration: 15,
        category: 'care',
        icon: 'fa-face-smile'
    },
    {
        id: 'royal-pkg',
        title: 'الباقة الملكية للعناية الفاخرة',
        description: 'تجربة الـ VIP الكاملة: شعر + دقن + ماسك بخار طمي + سنفرة بشرة + غسيل وتصفيف وسشوار.',
        price: 350,
        duration: 75,
        category: 'packages',
        icon: 'fa-crown'
    },
    {
        id: 'groom-pkg',
        title: 'باقة العريس المتكاملة',
        description: 'باقة متكاملة للعروس تشمل جميع الخدمات: شعر، لحية، حمام كريم، تنظيف بشرة ملكي، وتصفيف ليلة العمر.',
        price: 1000,
        duration: 120,
        category: 'packages',
        icon: 'fa-gem'
    }
];

// 2. حالة الحجز الحالية (Booking State)
let bookingState = {
    selectedServices: [], // تحتوي على كائنات الخدمة المحددة
    selectedDate: null,   // كائن التاريخ المختار
    selectedTimeSlot: null, // الوقت المحدد (سلسلة نصية)
    clientName: '',
    clientPhone: '',
    clientNotes: ''
};

// 3. الرزنامة (Calendar) المتغيرات
let currentCalendarDate = new Date();
const arabicMonths = [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
];
const arabicDays = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

// 4. عند تحميل المستند بالكامل
document.addEventListener('DOMContentLoaded', () => {
    initHeaderScroll();
    initMobileNav();
    renderServicesSection();
    renderServicesInPicker();
    initBookingSteps();
    initCalendar();
    initStatsCounter();
    loadAppointmentsDashboard();
    
    // إعداد أزرار مودال النجاح وسجل الحجز
    document.getElementById('btn-close-success').addEventListener('click', closeSuccessModal);
    document.getElementById('btn-clear-history').addEventListener('click', clearAppointmentsHistory);
});

// تأثير الهيدر عند التمرير
function initHeaderScroll() {
    const header = document.querySelector('.main-header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// قائمة الجوال الجانبية
function initMobileNav() {
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // إغلاق القائمة عند الضغط على أي رابط
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}

// رسم وعرض الخدمات في قسم الخدمات الرئيسي
function renderServicesSection() {
    const container = document.getElementById('services-container');
    if (!container) return;
    
    // أزرار التبويب
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterServices(btn.dataset.tab);
        });
    });
    
    displayServices(servicesData);
}

function displayServices(services) {
    const container = document.getElementById('services-container');
    container.innerHTML = '';
    
    services.forEach(service => {
        const isSelected = bookingState.selectedServices.some(s => s.id === service.id);
        const card = document.createElement('div');
        card.className = 'service-card';
        card.dataset.category = service.category;
        
        card.innerHTML = `
            <div class="service-icon">
                <i class="fa-solid ${service.icon === 'fa-razor' ? 'fa-user-check' : service.icon}"></i>
            </div>
            <h3 class="service-title">${service.title}</h3>
            <p class="service-desc">${service.description}</p>
            <div class="service-footer">
                <div class="service-meta">
                    <span class="service-price">${service.price} ج.م</span>
                    <span class="service-duration"><i class="fa-regular fa-clock"></i> ${service.duration} دقيقة</span>
                </div>
                <button class="service-select-btn ${isSelected ? 'selected' : ''}" data-id="${service.id}">
                    ${isSelected ? 'تم الاختيار' : 'اختيار الخدمة'}
                </button>
            </div>
        `;
        
        // حدث الضغط على زر اختيار الخدمة
        const selectBtn = card.querySelector('.service-select-btn');
        selectBtn.addEventListener('click', () => toggleServiceSelection(service, selectBtn));
        
        container.appendChild(card);
    });
}

function filterServices(category) {
    if (category === 'all') {
        displayServices(servicesData);
    } else {
        const filtered = servicesData.filter(s => s.category === category);
        displayServices(filtered);
    }
}

// رسم وعرض الخدمات في نموذج الحجز (الخطوة 1)
function renderServicesInPicker() {
    const picker = document.getElementById('booking-services-picker');
    if (!picker) return;
    
    picker.innerHTML = '';
    
    servicesData.forEach(service => {
        const item = document.createElement('div');
        item.className = 'booking-service-item';
        item.dataset.id = service.id;
        
        item.innerHTML = `
            <div class="booking-service-info">
                <div class="booking-service-checkbox">
                    <i class="fa-solid fa-check"></i>
                </div>
                <div class="booking-service-text">
                    <h4>${service.title}</h4>
                    <span><i class="fa-regular fa-clock"></i> ${service.duration} دقيقة</span>
                </div>
            </div>
            <div class="booking-service-price">${service.price} ج.م</div>
        `;
        
        item.addEventListener('click', () => {
            toggleServiceSelection(service);
            // تحديث البطاقات في شاشة الخدمات أيضاً لتتزامن
            displayServices(servicesData);
        });
        
        picker.appendChild(item);
    });
}

// إضافة أو إزالة الخدمة من الحجز
function toggleServiceSelection(service, btn = null) {
    const index = bookingState.selectedServices.findIndex(s => s.id === service.id);
    
    if (index > -1) {
        bookingState.selectedServices.splice(index, 1);
    } else {
        bookingState.selectedServices.push(service);
    }
    
    // تحديث الواجهات
    updateBookingSummary();
    
    // تحديث حالة الأزرار في الخطوة 1
    const pickerItems = document.querySelectorAll('.booking-service-item');
    pickerItems.forEach(item => {
        if (item.dataset.id === service.id) {
            item.classList.toggle('selected', index === -1);
        }
    });

    if (btn) {
        btn.classList.toggle('selected', index === -1);
        btn.textContent = index === -1 ? 'تم الاختيار' : 'اختيار الخدمة';
    }
    
    // تمكين أو تعطيل زر الانتقال للخطوة 2
    const toStep2Btn = document.getElementById('to-step-2');
    if (toStep2Btn) {
        toStep2Btn.disabled = bookingState.selectedServices.length === 0;
    }
}

// تحديث ملخص الحجز الجانبي
function updateBookingSummary() {
    const servicesListContainer = document.getElementById('summary-services');
    const totalDurationText = document.getElementById('summary-total-duration');
    const totalPriceText = document.getElementById('summary-total-price');
    
    if (!servicesListContainer) return;
    
    if (bookingState.selectedServices.length === 0) {
        servicesListContainer.innerHTML = '<li class="empty-list-message">لم يتم اختيار أي خدمة بعد.</li>';
        totalDurationText.textContent = '0 دقيقة';
        totalPriceText.textContent = '0 ج.م';
        return;
    }
    
    servicesListContainer.innerHTML = '';
    let totalDuration = 0;
    let totalPrice = 0;
    
    bookingState.selectedServices.forEach(s => {
        totalDuration += s.duration;
        totalPrice += s.price;
        
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${s.title}</span>
            <span>${s.price} ج.م</span>
        `;
        servicesListContainer.appendChild(li);
    });
    
    totalDurationText.textContent = `${totalDuration} دقيقة`;
    totalPriceText.textContent = `${totalPrice} ج.م`;
}

// إدارة التنقل بين الخطوات
function initBookingSteps() {
    const toStep2 = document.getElementById('to-step-2');
    const toStep3 = document.getElementById('to-step-3');
    const backTo1 = document.getElementById('back-to-1');
    const backTo2 = document.getElementById('back-to-2');
    
    if (toStep2) toStep2.addEventListener('click', () => switchStep(2));
    if (toStep3) toStep3.addEventListener('click', () => switchStep(3));
    if (backTo1) backTo1.addEventListener('click', () => switchStep(1));
    if (backTo2) backTo2.addEventListener('click', () => switchStep(2));
    
    // معالجة إرسال النموذج النهائي
    const form = document.getElementById('appointment-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            submitBooking();
        });
    }
}

function switchStep(stepNum) {
    // إخفاء كل المحتويات
    document.querySelectorAll('.booking-step-content').forEach(c => c.classList.remove('active'));
    // إظهار المحتوى المطلوب
    document.getElementById(`booking-step-${stepNum}`).classList.add('active');
    
    // تحديث شريط التقدم العلوي
    document.querySelectorAll('.step-nav-item').forEach(item => {
        const itemStep = parseInt(item.dataset.step);
        if (itemStep <= stepNum) {
            item.classList.add('active');
            item.querySelector('.step-num').style.background = 'var(--primary-gold)';
            item.querySelector('.step-num').style.color = '#111';
        } else {
            item.classList.remove('active');
            item.querySelector('.step-num').style.background = 'var(--bg-dark-1)';
            item.querySelector('.step-num').style.color = 'var(--text-muted)';
        }
    });

    // تمرير خفيف للأعلى في كارد الحجز في الشاشات الصغيرة
    const bookingCard = document.querySelector('.booking-form-card');
    if (bookingCard && window.innerWidth < 768) {
        bookingCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// 5. تهيئة الرزنامة وتحديث الأيام
function initCalendar() {
    const prevMonthBtn = document.getElementById('prev-month');
    const nextMonthBtn = document.getElementById('next-month');
    
    if (prevMonthBtn && nextMonthBtn) {
        prevMonthBtn.addEventListener('click', () => {
            currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
            renderCalendar();
        });
        
        nextMonthBtn.addEventListener('click', () => {
            currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
            renderCalendar();
        });
    }
    
    renderCalendar();
}

function renderCalendar() {
    const monthYearText = document.getElementById('calendar-month-year');
    const daysGrid = document.getElementById('calendar-days-grid');
    
    if (!daysGrid) return;
    
    daysGrid.innerHTML = '';
    
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    
    monthYearText.textContent = `${arabicMonths[month]} ${year}`;
    
    // اليوم الأول في الشهر
    const firstDayIndex = new Date(year, month, 1).getDay();
    // آخر يوم في الشهر الحالي
    const lastDay = new Date(year, month + 1, 0).getDate();
    // آخر يوم في الشهر السابق
    const prevLastDay = new Date(year, month, 0).getDate();
    
    const today = new Date();
    
    // تعبئة الأيام الفارغة من الشهر السابق
    for (let x = firstDayIndex; x > 0; x--) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day disabled';
        dayDiv.textContent = prevLastDay - x + 1;
        daysGrid.appendChild(dayDiv);
    }
    
    // تعبئة أيام الشهر الحالي
    for (let i = 1; i <= lastDay; i++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day';
        dayDiv.textContent = i;
        
        const thisDate = new Date(year, month, i);
        
        // التحقق من اليوم اليوم
        if (thisDate.toDateString() === today.toDateString()) {
            dayDiv.classList.add('today');
        }
        
        // تعطيل الأيام الماضية (قبل اليوم)
        // نقارن مع بداية اليوم الحالي لتجنب تعطيل اليوم الجاري
        const compareToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        if (thisDate < compareToday) {
            dayDiv.classList.add('disabled');
        } else {
            // إضافة حدث الضغط
            dayDiv.addEventListener('click', () => {
                // إزالة التحديد السابق
                document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
                dayDiv.classList.add('selected');
                
                selectDate(thisDate);
            });
        }
        
        // إذا كان هذا التاريخ هو المختار مسبقاً، نحدده
        if (bookingState.selectedDate && thisDate.toDateString() === bookingState.selectedDate.toDateString()) {
            dayDiv.classList.add('selected');
        }
        
        daysGrid.appendChild(dayDiv);
    }
}

// عند اختيار يوم محدد
function selectDate(date) {
    bookingState.selectedDate = date;
    
    // تحديث عرض اليوم في الواجهة
    const dateDisplay = document.getElementById('selected-date-display');
    const formattedDateArabic = `${arabicDays[date.getDay()]}، ${date.getDate()} ${arabicMonths[date.getMonth()]} ${date.getFullYear()}`;
    dateDisplay.textContent = formattedDateArabic;
    
    // حفظ في ملخص الجانب
    const summaryDateTimeSection = document.getElementById('summary-datetime-section');
    const summaryDateText = document.getElementById('summary-date-text');
    summaryDateTimeSection.style.display = 'block';
    summaryDateText.textContent = formattedDateArabic;
    
    // تفريغ وقت الحجز السابق
    bookingState.selectedTimeSlot = null;
    updateTimeSummaryDisplay();
    
    // تحميل أوقات العمل المتاحة لهذا اليوم
    renderTimeSlots(date);
}

// عرض وتوليد أوقات الحلاقة المتاحة
function renderTimeSlots(date) {
    const picker = document.getElementById('time-slots-picker');
    if (!picker) return;
    
    picker.innerHTML = '';
    
    // توليد فترات زمنية من الساعة 12:00 ظهراً إلى 11:30 مساءً (كل 30 دقيقة)
    const slots = [];
    for (let hour = 12; hour <= 23; hour++) {
        const period = hour >= 12 && hour < 24 ? 'م' : 'ص';
        const displayHour = hour > 12 ? hour - 12 : hour;
        
        slots.push(`${displayHour.toString().padStart(2, '0')}:00 ${period}`);
        slots.push(`${displayHour.toString().padStart(2, '0')}:30 ${period}`);
    }
    
    // محاكاة مواعيد محجوزة بناءً على اليوم لجعل النظام واقعياً
    // نستخدم تاريخ اليوم كمولد بذور عشوائي ثابت لليوم لتثبيت النتائج لليوم نفسه
    const dateSeed = date.getDate() + date.getMonth();
    const bookedIndices = [];
    // حجز 5 أوقات عشوائية تقريباً
    for (let k = 0; k < 6; k++) {
        const index = Math.abs(Math.sin(dateSeed + k) * slots.length) | 0;
        bookedIndices.push(index);
    }
    
    slots.forEach((slot, idx) => {
        const btn = document.createElement('div');
        btn.className = 'time-slot';
        btn.textContent = slot;
        
        const isBooked = bookedIndices.includes(idx);
        
        if (isBooked) {
            btn.classList.add('booked');
            btn.title = "هذا الوقت محجوز بالفعل";
        } else {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
                btn.classList.add('selected');
                
                selectTimeSlot(slot);
            });
        }
        
        // إذا كان هذا الوقت مختاراً سابقاً
        if (bookingState.selectedTimeSlot === slot) {
            btn.classList.add('selected');
        }
        
        picker.appendChild(btn);
    });
}

function selectTimeSlot(slot) {
    bookingState.selectedTimeSlot = slot;
    updateTimeSummaryDisplay();
    
    // تمكين زر الانتقال للخطوة 3
    const toStep3Btn = document.getElementById('to-step-3');
    if (toStep3Btn) {
        toStep3Btn.disabled = false;
    }
}

function updateTimeSummaryDisplay() {
    const summaryTimeText = document.getElementById('summary-time-text');
    const toStep3Btn = document.getElementById('to-step-3');
    
    if (bookingState.selectedTimeSlot) {
        summaryTimeText.textContent = bookingState.selectedTimeSlot;
        if (toStep3Btn) toStep3Btn.disabled = false;
    } else {
        summaryTimeText.textContent = 'الرجاء تحديد وقت';
        if (toStep3Btn) toStep3Btn.disabled = true;
    }
}

// إتمام الحجز وحفظ البيانات
function submitBooking() {
    const nameInput = document.getElementById('client-name');
    const phoneInput = document.getElementById('client-phone');
    const notesInput = document.getElementById('client-notes');
    
    bookingState.clientName = nameInput.value.trim();
    bookingState.clientPhone = phoneInput.value.trim();
    bookingState.clientNotes = notesInput ? notesInput.value.trim() : '';
    
    if (!bookingState.clientName || !bookingState.clientPhone) {
        alert('يرجى ملء جميع الحقول المطلوبة.');
        return;
    }
    
    // توليد رقم الحجز العشوائي
    const bookingId = 'LYB-' + Math.floor(10000 + Math.random() * 90000);
    const totalPrice = bookingState.selectedServices.reduce((sum, s) => sum + s.price, 0);
    const servicesTitles = bookingState.selectedServices.map(s => s.title).join(' + ');
    
    const formattedDate = `${arabicDays[bookingState.selectedDate.getDay()]}، ${bookingState.selectedDate.getDate()} ${arabicMonths[bookingState.selectedDate.getMonth()]} ${bookingState.selectedDate.getFullYear()}`;
    
    const newAppointment = {
        id: bookingId,
        clientName: bookingState.clientName,
        clientPhone: bookingState.clientPhone,
        services: servicesTitles,
        date: formattedDate,
        time: bookingState.selectedTimeSlot,
        price: `${totalPrice} ج.م`,
        status: 'confirmed', // confirmed, cancelled
        createdAt: new Date().toISOString()
    };
    
    // حفظ الحجز في localStorage
    saveAppointmentToLocalStorage(newAppointment);
    
    // عرض المودال بتصميم التذكرة الفاخرة
    document.getElementById('ticket-id').textContent = newAppointment.id;
    document.getElementById('ticket-client-name').textContent = newAppointment.clientName;
    document.getElementById('ticket-datetime').textContent = `${newAppointment.date} الساعة ${newAppointment.time}`;
    document.getElementById('ticket-services').textContent = newAppointment.services;
    document.getElementById('ticket-price').textContent = newAppointment.price;
    
    openSuccessModal();
    
    // إعادة تعيين النموذج وحالة الحجز بالكامل
    resetBookingForm();
}

function saveAppointmentToLocalStorage(appt) {
    let appointments = JSON.parse(localStorage.getItem('leiby_appointments')) || [];
    appointments.unshift(appt); // إضافة في البداية ليكون الأحدث أولاً
    localStorage.setItem('leiby_appointments', JSON.stringify(appointments));
    
    // تحديث لوحة التحكم
    loadAppointmentsDashboard();
}

// عرض وإخفاء مودال النجاح
function openSuccessModal() {
    document.getElementById('success-modal').classList.add('active');
}

function closeSuccessModal() {
    document.getElementById('success-modal').classList.remove('active');
    // الانتقال لقسم "حجوزاتي"
    window.location.hash = 'my-appointments';
}

// إعادة تهيئة نموذج الحجز بالكامل
function resetBookingForm() {
    bookingState = {
        selectedServices: [],
        selectedDate: null,
        selectedTimeSlot: null,
        clientName: '',
        clientPhone: '',
        clientNotes: ''
    };
    
    // مسح الحقول النصية
    document.getElementById('client-name').value = '';
    document.getElementById('client-phone').value = '';
    const notes = document.getElementById('client-notes');
    if (notes) notes.value = '';
    
    // إعادة تعيين الواجهات
    updateBookingSummary();
    document.querySelectorAll('.booking-service-item').forEach(i => i.classList.remove('selected'));
    document.querySelectorAll('.service-select-btn').forEach(b => {
        b.classList.remove('selected');
        b.textContent = 'اختيار الخدمة';
    });
    
    document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
    document.getElementById('selected-date-display').textContent = 'الرجاء اختيار يوم';
    document.getElementById('summary-datetime-section').style.display = 'none';
    
    const timeSlotsGrid = document.getElementById('time-slots-picker');
    if (timeSlotsGrid) {
        timeSlotsGrid.innerHTML = '<p class="select-day-prompt">الرجاء اختيار تاريخ من التقويم لعرض الأوقات المتاحة</p>';
    }
    
    // الانتقال للخطوة الأولى مجدداً
    switchStep(1);
    
    // تعطيل الأزرار مجدداً
    document.getElementById('to-step-2').disabled = true;
    document.getElementById('to-step-3').disabled = true;
}

// 6. تحميل وإدارة لوحة التحكم بحجوزات العميل
function loadAppointmentsDashboard() {
    const tbody = document.getElementById('appointments-tbody');
    if (!tbody) return;
    
    const appointments = JSON.parse(localStorage.getItem('leiby_appointments')) || [];
    
    if (appointments.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="no-appointments">
                    <i class="fa-regular fa-calendar-xmark" style="font-size: 3rem; margin-bottom: 1rem; color: var(--text-muted);"></i>
                    <p>لا توجد حجوزات مسجلة حالياً. قم بحجز موعدك الأول الآن!</p>
                    <a href="#booking" class="btn btn-gold btn-sm" style="margin-top: 1rem; display: inline-block;">احجز موعد الآن</a>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = '';
    
    appointments.forEach(appt => {
        const tr = document.createElement('tr');
        
        const statusBadge = appt.status === 'confirmed' 
            ? '<span class="status-badge status-confirmed">مؤكد</span>' 
            : '<span class="status-badge status-cancelled">ملغي</span>';
            
        const actionButton = appt.status === 'confirmed'
            ? `<button class="btn-cancel-appt" data-id="${appt.id}">إلغاء الحجز</button>`
            : '<span style="color: var(--text-muted);">لا توجد إجراءات</span>';
            
        tr.innerHTML = `
            <td><strong>${appt.id}</strong></td>
            <td>${appt.services}</td>
            <td>${appt.date} - ${appt.time}</td>
            <td>${appt.price}</td>
            <td>${statusBadge}</td>
            <td>${actionButton}</td>
        `;
        
        // حدث الإلغاء
        if (appt.status === 'confirmed') {
            tr.querySelector('.btn-cancel-appt').addEventListener('click', () => {
                cancelAppointment(appt.id);
            });
        }
        
        tbody.appendChild(tr);
    });
}

function cancelAppointment(id) {
    if (!confirm(`هل أنت متأكد من رغبتك في إلغاء الحجز ذو الرقم ${id}؟`)) return;
    
    let appointments = JSON.parse(localStorage.getItem('leiby_appointments')) || [];
    const index = appointments.findIndex(a => a.id === id);
    
    if (index > -1) {
        appointments[index].status = 'cancelled';
        localStorage.setItem('leiby_appointments', JSON.stringify(appointments));
        loadAppointmentsDashboard();
    }
}

function clearAppointmentsHistory() {
    if (!confirm('هل أنت متأكد من رغبتك في مسح سجل الحجوزات بالكامل من هذا المتصفح؟ لا يمكن التراجع عن هذا الإجراء.')) return;
    
    localStorage.removeItem('leiby_appointments');
    loadAppointmentsDashboard();
}

// 7. تحريك إحصائيات الأرقام (Counter Animation)
function initStatsCounter() {
    const statsSection = document.querySelector('.stats-section');
    if (!statsSection) return;
    
    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                document.querySelectorAll('.stat-number').forEach(stat => {
                    const target = parseInt(stat.dataset.target);
                    animateNumber(stat, target);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    observer.observe(statsSection);
}

function animateNumber(element, target) {
    let current = 0;
    const duration = 2000; // 2 seconds
    const increment = target / (duration / 16); // 60 FPS
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            clearInterval(timer);
            element.textContent = formatStatDisplay(target);
        } else {
            element.textContent = formatStatDisplay(Math.floor(current));
        }
    }, 16);
}

function formatStatDisplay(num) {
    if (num >= 1000) {
        return (num / 1000).toFixed(0) + 'K+';
    }
    if (num === 10) {
        return num + '+';
    }
    if (num === 100) {
        return num + '%';
    }
    return num;
}
