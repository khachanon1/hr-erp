const STORAGE_KEY = 'hr_erp_multi_page_v1';

const DEFAULT_DATA = {
    branding: {
        companyName: 'Nexus HR-ERP',
        slogan: 'ระบบบริหารทรัพยากรบุคคลและเงินเดือน',
        logoBase64: '',
        primaryColor: '#2563eb',
        primaryHover: '#1d4ed8',
        primaryLight: '#eff6ff',
        officeLat: 16.4419,
        officeLng: 102.8360
    },
    users: [
        {
            id: 'u1', username: 'admin', password: '123',
            fullName: 'สมชาย ใจดี (Admin/HR)', position: 'HR Manager',
            baseSalary: 45000, leaveQuotas: { annual: 6, sick: 30, personal: 3 },
            permissions: { approve_leave: true, manage_payroll: true, post_announcement: true, manage_users: true, manage_branding: true }
        },
        {
            id: 'u2', username: 'manager', password: '123',
            fullName: 'วิภาดา มั่นคง (หัวหน้างาน)', position: 'Team Lead',
            baseSalary: 38000, leaveQuotas: { annual: 6, sick: 30, personal: 3 },
            permissions: { approve_leave: true, manage_payroll: false, post_announcement: true, manage_users: false, manage_branding: false }
        },
        {
            id: 'u3', username: 'emp1', password: '123',
            fullName: 'กิตติพงษ์ ขยันยิ่ง (พนักงาน)', position: 'IT Support',
            baseSalary: 22000, leaveQuotas: { annual: 5, sick: 29, personal: 3 },
            permissions: { approve_leave: false, manage_payroll: false, post_announcement: false, manage_users: false, manage_branding: false }
        }
    ],
    attendances: [
        {
            id: 'att1', userId: 'u3', userName: 'กิตติพงษ์ ขยันยิ่ง (พนักงาน)',
            date: '29/11/2569', inTime: '08:30:00', inGps: '16.44190, 102.83600 (ในพื้นที่สำนักงาน)',
            outTime: null, outGps: null, note: 'เข้าออฟฟิศ'
        }
    ],
    leaves: [
        {
            id: 'lv1', userId: 'u3', userName: 'กิตติพงษ์ ขยันยิ่ง (พนักงาน)',
            type: 'ลาพักร้อน', startDate: '2026-12-04', endDate: '2026-12-05',
            days: 2, reason: 'กลับบ้านต่างจังหวัด', status: 'PENDING', approverNote: ''
        }
    ],
    payrolls: [
        {
            id: 'pay1', month: 'พฤศจิกายน 2569', userId: 'u3',
            userName: 'กิตติพงษ์ ขยันยิ่ง (พนักงาน)', position: 'IT Support',
            baseSalary: 22000,
            earnings: [
                { label: 'เงินเดือนพื้นฐาน', amount: 22000 },
                { label: 'ค่า OT (8 ชม.)', amount: 1100 }
            ],
            deductions: [{ label: 'ประกันสังคม', amount: 750 }],
            totalEarnings: 23100, totalDeductions: 750, netPay: 22350
        }
    ],
    announcements: [
        {
            id: 'ann1', title: 'แจ้งวันหยุดและระเบียบการลงเวลา GPS', category: 'สำคัญ',
            content: 'กรุณากดลงเวลาเข้าและออกงานพร้อมเปิด GPS ทุกครั้ง',
            author: 'สมชาย ใจดี (Admin/HR)', date: '29 พ.ย. 2569'
        }
    ]
};

function loadDB() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_DATA));
        return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
    return JSON.parse(raw);
}

function saveDB(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function setActiveSession(user) {
    sessionStorage.setItem('hr_erp_session_user', JSON.stringify(user));
}

function getActiveSession() {
    const raw = sessionStorage.getItem('hr_erp_session_user');
    return raw ? JSON.parse(raw) : null;
}

function logoutSession() {
    sessionStorage.removeItem('hr_erp_session_user');
    window.location.href = 'index.html';
}

function applyThemeAndBrand(db) {
    const b = db.branding;
    document.documentElement.style.setProperty('--primary', b.primaryColor);
    document.documentElement.style.setProperty('--primary-hover', b.primaryHover);
    document.documentElement.style.setProperty('--primary-light', b.primaryLight);

    document.querySelectorAll('.brand-name').forEach(el => el.textContent = b.companyName);
    document.querySelectorAll('.brand-slogan').forEach(el => el.textContent = b.slogan);

    const initials = (b.companyName || 'HR').substring(0, 2).toUpperCase();
    document.querySelectorAll('.brand-logo-text').forEach(el => el.textContent = initials);

    if (b.logoBase64) {
        document.querySelectorAll('.brand-logo-img').forEach(img => { img.src = b.logoBase64; img.classList.remove('hidden'); });
        document.querySelectorAll('.brand-logo-text').forEach(txt => txt.classList.add('hidden'));
    } else {
        document.querySelectorAll('.brand-logo-img').forEach(img => img.classList.add('hidden'));
        document.querySelectorAll('.brand-logo-text').forEach(txt => txt.classList.remove('hidden'));
    }
}

function calcDistanceMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function renderAnnouncementsBox(containerId, announcements) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = announcements.map(a => `
        <div class="p-4 rounded-xl border border-slate-200 bg-white">
            <div class="flex items-center justify-between gap-2 mb-1">
                <span class="font-bold text-slate-900 text-sm">${a.title}</span>
                <span class="text-[11px] px-2.5 py-0.5 rounded-full bg-brand-light text-brand font-semibold">${a.category}</span>
            </div>
            <p class="text-xs text-slate-600 whitespace-pre-line">${a.content}</p>
            <div class="text-[11px] text-slate-400 mt-2">โดย ${a.author} • ${a.date}</div>
        </div>
    `).join('');
}