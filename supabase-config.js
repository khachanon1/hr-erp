// supabase-config.js
const SUPABASE_URL = 'https://irxzpxawmnfwaevweapb.supabase.co';
const SUPABASE_ANON_KEY = 'วาง_คีย์_SUPABASE_ตรงนี้';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const BRAND_STORAGE_KEY = 'hr_erp_brand_cfg_v1';
const DEFAULT_BRANDING = {
    companyName: 'Nexus HR-ERP',
    slogan: 'ระบบบริหารทรัพยากรบุคคลและเงินเดือนอัจฉริยะ',
    logoBase64: '',
    primaryColor: '#2563eb',
    officeLat: 16.4419,
    officeLng: 102.8360
};

const DEFAULT_EMPLOYEES = [
    {
        id: 'u_admin', username: 'admin', password: '123',
        fullName: 'สมชาย ใจดี', position: 'HR Director', roleLabel: 'Admin / HR',
        avatar: 'สช', baseSalary: 55000,
        leaveQuotas: { annual: 6, sick: 30, personal: 3 },
        permissions: { view_all_attendance: true, approve_leave: true, manage_payroll: true, manage_employees: true, manage_branding: true }
    },
    {
        id: 'u_mgr', username: 'manager', password: '123',
        fullName: 'วิภาดา มั่นคง', position: 'Operations Manager', roleLabel: 'หัวหน้างาน',
        avatar: 'วภ', baseSalary: 42000,
        leaveQuotas: { annual: 6, sick: 30, personal: 3 },
        permissions: { view_all_attendance: true, approve_leave: true, manage_payroll: false, manage_employees: false, manage_branding: false }
    },
    {
        id: 'u_emp1', username: 'emp1', password: '123',
        fullName: 'กิตติพงษ์ ขยันยิ่ง', position: 'IT Support Specialist', roleLabel: 'พนักงานทั่วไป',
        avatar: 'กต', baseSalary: 24000,
        leaveQuotas: { annual: 6, sick: 30, personal: 3 },
        permissions: { view_all_attendance: false, approve_leave: false, manage_payroll: false, manage_employees: false, manage_branding: false }
    }
];

let state = {
    branding: loadBranding(),
    users: [],
    attendances: [],
    leaves: [],
    payrolls: [],
    announcements: []
};
let currentUser = null;
let currentView = 'dashboard';
let currentGPS = null;
let tempLogoBase64 = state.branding.logoBase64 || '';

function loadBranding() {
    const raw = localStorage.getItem(BRAND_STORAGE_KEY);
    return raw ? { ...DEFAULT_BRANDING, ...JSON.parse(raw) } : { ...DEFAULT_BRANDING };
}

function showToast(msg, type = 'info') {
    const wrap = document.getElementById('toast-container');
    const color = type === 'error' ? 'bg-rose-600' : type === 'success' ? 'bg-emerald-600' : 'bg-slate-800';
    const el = document.createElement('div');
    el.className = `${color} text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg`;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3200);
}

function applyBranding() {
    const b = state.branding;
    document.documentElement.style.setProperty('--primary-color', b.primaryColor);
    document.documentElement.style.setProperty('--primary-hover', b.primaryColor);
    document.documentElement.style.setProperty('--primary-light', b.primaryColor + '18');

    document.querySelectorAll('.brand-company-name').forEach(el => el.textContent = b.companyName);
    document.querySelectorAll('.brand-company-slogan').forEach(el => el.textContent = b.slogan);
    document.getElementById('login-company-name').textContent = b.companyName;
    document.getElementById('login-company-slogan').textContent = b.slogan;
    document.getElementById('slip-company-name').textContent = b.companyName;

    const initials = (b.companyName || 'HR').substring(0, 2).toUpperCase();
    document.querySelectorAll('.brand-logo-text').forEach(el => el.textContent = initials);
    document.getElementById('login-logo-text').textContent = initials;

    document.querySelectorAll('.brand-logo-img').forEach(img => {
        if (b.logoBase64) {
            img.src = b.logoBase64;
            img.classList.remove('hidden');
        } else {
            img.classList.add('hidden');
        }
    });
    const loginImg = document.getElementById('login-logo-img');
    const loginTxt = document.getElementById('login-logo-text');
    if (b.logoBase64) {
        loginImg.src = b.logoBase64;
        loginImg.classList.remove('hidden');
        loginTxt.classList.add('hidden');
    } else {
        loginImg.classList.add('hidden');
        loginTxt.classList.remove('hidden');
    }
}

function mapEmployeeRow(r) {
    return {
        id: r.id,
        username: r.username || r.id,
        password: r.password || '123',
        fullName: r.full_name,
        position: r.position,
        roleLabel: r.role || 'พนักงาน',
        avatar: (r.full_name || 'HR').substring(0, 2),
        baseSalary: Number(r.base_salary) || 20000,
        leaveQuotas: {
            annual: Number(r.quota_annual ?? 6),
            sick: Number(r.quota_sick ?? 30),
            personal: Number(r.quota_personal ?? 3)
        },
        permissions: {
            view_all_attendance: r.role === 'HR / แอดมิน' || r.role === 'หัวหน้างาน' || r.id === 'u_admin' || r.id === 'u_mgr',
            approve_leave: r.role === 'HR / แอดมิน' || r.role === 'หัวหน้างาน' || r.id === 'u_admin' || r.id === 'u_mgr',
            manage_payroll: r.role === 'HR / แอดมิน' || r.id === 'u_admin',
            manage_employees: r.role === 'HR / แอดมิน' || r.id === 'u_admin',
            manage_branding: r.role === 'HR / แอดมิน' || r.id === 'u_admin'
        }
    };
}

async function ensureSeedData() {
    const { data, error } = await sb.from('employees').select('id').limit(1);
    if (error) throw error;
    if (!data || data.length === 0) {
        await sb.from('employees').insert(DEFAULT_EMPLOYEES.map(u => ({
            id: u.id,
            full_name: u.fullName,
            position: u.position,
            role: u.roleLabel,
            base_salary: u.baseSalary,
            quota_annual: u.leaveQuotas.annual,
            quota_sick: u.leaveQuotas.sick,
            quota_personal: u.leaveQuotas.personal
        })));
        await sb.from('announcements').insert([{
            id: 'ann_1',
            title: 'ยินดีต้อนรับสู่ HR-ERP Cloud Platform',
            content: 'เชื่อมต่อฐานข้อมูล Supabase สำเร็จ สามารถลงเวลา GPS ยื่นใบลา และออกสลิปเงินเดือนได้จริง',
            author: 'สมชาย ใจดี (Admin / HR)',
            post_date: new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })
        }]);
    }
}

async function refreshFromSupabase() {
    const loginBadge = document.getElementById('db-badge-login');
    const sideStatus = document.getElementById('db-status-sidebar');
    try {
        await ensureSeedData();
        const [empRes, attRes, lvRes, payRes, annRes] = await Promise.all([
            sb.from('employees').select('*').order('id'),
            sb.from('attendances').select('*').order('created_at', { ascending: false }),
            sb.from('leaves').select('*').order('created_at', { ascending: false }),
            sb.from('payrolls').select('*').order('created_at', { ascending: false }),
            sb.from('announcements').select('*').order('created_at', { ascending: false })
        ]);
        if (empRes.error) throw empRes.error;

        const dbUsers = (empRes.data || []).map(mapEmployeeRow);
        state.users = dbUsers.map(u => {
            const preset = DEFAULT_EMPLOYEES.find(d => d.id === u.id);
            return preset ? { ...u, username: preset.username, password: preset.password, permissions: preset.permissions } : u;
        });

        state.attendances = (attRes.data || []).map(a => ({
            id: a.id,
            userId: a.emp_id,
            userName: a.emp_name,
            date: a.work_date,
            inTime: a.in_time,
            inGps: a.in_gps,
            outTime: a.out_time,
            outGps: a.out_gps,
            note: a.note
        }));

        state.leaves = (lvRes.data || []).map(l => ({
            id: l.id,
            userId: l.emp_id,
            userName: l.emp_name,
            type: l.leave_type,
            startDate: l.start_date,
            endDate: l.end_date,
            days: Number(l.days) || 1,
            reason: l.reason,
            status: l.status,
            approverNote: l.note
        }));

        state.payrolls = (payRes.data || []).map(p => ({
            id: p.id,
            userId: p.emp_id,
            userName: p.emp_name,
            month: p.pay_month,
            baseSalary: Number(p.base_salary) || 0,
            totalEarnings: Number(p.total_earnings) || 0,
            totalDeductions: Number(p.total_deductions) || 0,
            netPay: Number(p.net_pay) || 0
        }));

        state.announcements = (annRes.data || []).map(n => ({
            id: n.id,
            title: n.title,
            content: n.content,
            author: n.author,
            date: n.post_date
        }));

        if (loginBadge) {
            loginBadge.textContent = 'เชื่อมต่อ Supabase สำเร็จ ✓';
            loginBadge.className = 'mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700';
        }
        if (sideStatus) sideStatus.textContent = 'Supabase Connected ✓';

        if (currentUser) {
            currentUser = state.users.find(u => u.id === currentUser.id) || state.users[0];
            renderApp();
        }
    } catch (err) {
        console.error(err);
        if (!state.users.length) state.users = [...DEFAULT_EMPLOYEES];
        if (loginBadge) {
            loginBadge.textContent = 'ตรวจ API Key หรือตาราง Supabase';
            loginBadge.className = 'mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700';
        }
        if (sideStatus) sideStatus.textContent = 'Supabase Offline Mode';
    }
}

function startSession(user) {
    currentUser = user;
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app-layout').classList.remove('hidden');
    renderApp();
    switchView('dashboard');
    showToast(`เข้าสู่ระบบในฐานะ ${user.fullName}`, 'success');
}

document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const u = document.getElementById('login-username').value.trim();
    const p = document.getElementById('login-password').value.trim();
    const found = state.users.find(x => x.username === u && x.password === p);
    if (!found) return showToast('ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง (ลอง admin / 123)', 'error');
    startSession(found);
});

function quickLogin(username) {
    const found = state.users.find(x => x.username === username) || DEFAULT_EMPLOYEES.find(x => x.username === username);
    if (!found) return;
    document.getElementById('role-switcher').value = found.username;
    startSession(found);
}

function logout() {
    currentUser = null;
    document.getElementById('app-layout').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
}

function toggleMobileSidebar() {
    document.getElementById('sidebar').classList.toggle('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.toggle('hidden');
}

function switchView(viewName) {
    currentView = viewName;
    document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
    const target = document.getElementById('view-' + viewName);
    if (target) target.classList.remove('hidden');

    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.className = 'nav-item w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition';
    });
    const activeNav = document.querySelector(`.nav-item[data-view="${viewName}"]`);
    if (activeNav) {
        activeNav.className = 'nav-item w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-brand-light text-brand transition';
    }

    if (viewName === 'attendance') fetchCurrentGPS();
    if (viewName === 'payroll') renderPayrollSection();
    if (viewName === 'employees') renderEmployeesSection();
    if (viewName === 'branding') loadBrandingForm();

    document.getElementById('sidebar').classList.add('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.add('hidden');
}

function renderSidebarNav() {
    const perms = currentUser.permissions;
    const menus = [
        { id: 'dashboard', label: 'ภาพรวมระบบ', show: true },
        { id: 'attendance', label: 'ลงเวลา GPS', show: true },
        { id: 'leaves', label: 'ลางาน / อนุมัติใบลา', show: true },
        { id: 'payroll', label: 'เงินเดือน / OT / สลิป', show: true },
        { id: 'announcements', label: 'ประกาศบริษัท', show: true },
        { id: 'employees', label: 'จัดการพนักงาน', show: perms.manage_employees },
        { id: 'branding', label: 'ตั้งค่าแบรนด์', show: perms.manage_branding }
    ];
    document.getElementById('sidebar-nav').innerHTML = menus.filter(m => m.show).map(m =>
        `<button type="button" data-view="${m.id}" onclick="switchView('${m.id}')" class="nav-item w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition">${m.label}</button>`
    ).join('');
}

function renderApp() {
    applyBranding();
    renderSidebarNav();
    document.getElementById('user-avatar').textContent = currentUser.avatar;
    document.getElementById('user-fullname').textContent = currentUser.fullName;
    document.getElementById('user-role-badge').textContent = `${currentUser.roleLabel} • ${currentUser.position}`;
    document.getElementById('dash-welcome-name').textContent = currentUser.fullName;

    const todayStr = new Date().toLocaleDateString('th-TH');
    const todayAtt = state.attendances.find(a => a.userId === currentUser.id && a.date === todayStr);
    document.getElementById('stat-attendance').textContent = todayAtt
        ? (todayAtt.outTime ? `ออกงานแล้ว (${todayAtt.outTime})` : `เข้างานแล้ว (${todayAtt.inTime})`)
        : 'ยังไม่ลงเวลาเข้า';
    document.getElementById('stat-leave-quota').textContent = `${currentUser.leaveQuotas.annual} วัน`;
    document.getElementById('stat-pending-leaves').textContent = `${state.leaves.filter(l => l.status === 'PENDING').length} รายการ`;
    document.getElementById('stat-total-emp').textContent = `${state.users.length} คน`;

    document.getElementById('quota-annual').textContent = `${currentUser.leaveQuotas.annual} วัน`;
    document.getElementById('quota-sick').textContent = `${currentUser.leaveQuotas.sick} วัน`;
    document.getElementById('quota-personal').textContent = `${currentUser.leaveQuotas.personal} วัน`;

    renderAnnouncements();
    renderAttendanceTable();
    renderLeavesSection();
}

function calcDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function updateGPSUI(lat, lng, label) {
    const dist = calcDistance(lat, lng, Number(state.branding.officeLat), Number(state.branding.officeLng));
    const inside = dist <= 500;
    currentGPS = `${lat.toFixed(5)}, ${lng.toFixed(5)} (${inside ? 'ในพื้นที่สำนักงาน' : 'นอกพื้นที่'})`;
    document.getElementById('gps-dot').className = `w-2.5 h-2.5 rounded-full ${inside ? 'bg-emerald-500' : 'bg-amber-500'}`;
    document.getElementById('gps-coords').textContent = `พิกัด: ${lat.toFixed(5)}, ${lng.toFixed(5)} ${label}`;
    document.getElementById('gps-distance').textContent = `ระยะห่างจากสำนักงาน: ${dist} เมตร (${inside ? 'ในรัศมี 500ม.' : 'นอกรัศมี 500ม.'})`;
}

function simulateOfficeGPS() {
    updateGPSUI(Number(state.branding.officeLat), Number(state.branding.officeLng), '[จำลอง]');
}

function fetchCurrentGPS() {
    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            pos => updateGPSUI(pos.coords.latitude, pos.coords.longitude, '[GPS จริง]'),
            () => simulateOfficeGPS()
        );
    } else {
        simulateOfficeGPS();
    }
}

async function recordAttendance(type) {
    if (!currentGPS) simulateOfficeGPS();
    const now = new Date();
    const dateStr = now.toLocaleDateString('th-TH');
    const timeStr = now.toLocaleTimeString('th-TH', { hour12: false });
    const note = document.getElementById('att-note').value.trim() || '-';
    const existing = state.attendances.find(a => a.userId === currentUser.id && a.date === dateStr);

    if (type === 'IN') {
        if (existing) return showToast('วันนี้คุณกดเข้างานไปแล้ว', 'error');
        const { error } = await sb.from('attendances').insert({
            id: 'att_' + Date.now(),
            emp_id: currentUser.id,
            emp_name: currentUser.fullName,
            work_date: dateStr,
            in_time: timeStr,
            in_gps: currentGPS,
            out_time: null,
            out_gps: null,
            note
        });
        if (error) return showToast('บันทึกไม่สำเร็จ: ' + error.message, 'error');
        showToast('บันทึกเวลาเข้างานลง Supabase แล้ว', 'success');
    } else {
        if (!existing) return showToast('กรุณากดเข้างานก่อน', 'error');
        const { error } = await sb.from('attendances').update({
            out_time: timeStr,
            out_gps: currentGPS
        }).eq('id', existing.id);
        if (error) return showToast('บันทึกไม่สำเร็จ: ' + error.message, 'error');
        showToast('บันทึกเวลาออกงานลง Supabase แล้ว', 'success');
    }
    document.getElementById('att-note').value = '';
    await refreshFromSupabase();
}

function renderAttendanceTable() {
    const canAll = currentUser.permissions.view_all_attendance;
    document.getElementById('att-scope-label').textContent = canAll ? 'แสดงข้อมูลทั้งหมดในระบบ' : 'แสดงรายการของคุณ';
    const rows = canAll ? state.attendances : state.attendances.filter(a => a.userId === currentUser.id);
    document.getElementById('attendance-table-body').innerHTML = rows.map(r => `
        <tr>
            <td class="py-3 px-3 font-medium text-slate-800">${r.userName}</td>
            <td class="py-3 px-3 text-slate-600">${r.date}</td>
            <td class="py-3 px-3 text-emerald-700 text-xs">${r.inTime || '-'}<br><span class="text-slate-400">${r.inGps || ''}</span></td>
            <td class="py-3 px-3 text-rose-700 text-xs">${r.outTime ? `${r.outTime}<br><span class="text-slate-400">${r.outGps || ''}</span>` : '-'}</td>
            <td class="py-3 px-3 text-slate-500 text-xs">${r.note || '-'}</td>
        </tr>
    `).join('') || '<tr><td colspan="5" class="py-6 text-center text-slate-400">ยังไม่มีประวัติลงเวลา</td></tr>';
}

document.getElementById('leave-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    const { error } = await sb.from('leaves').insert({
        id: 'lv_' + Date.now(),
        emp_id: currentUser.id,
        emp_name: currentUser.fullName,
        leave_type: document.getElementById('leave-type').value,
        start_date: document.getElementById('leave-start').value,
        end_date: document.getElementById('leave-end').value,
        days: parseFloat(document.getElementById('leave-days').value),
        reason: document.getElementById('leave-reason').value.trim(),
        status: 'PENDING',
        note: ''
    });
    if (error) return showToast('ส่งใบลาไม่สำเร็จ: ' + error.message, 'error');
    this.reset();
    document.getElementById('leave-days').value = 1;
    showToast('ส่งใบลาลงฐานข้อมูลเรียบร้อยแล้ว', 'success');
    await refreshFromSupabase();
});

async function decideLeave(id, status) {
    const lv = state.leaves.find(x => x.id === id);
    if (!lv) return;
    const note = prompt(status === 'APPROVED' ? 'หมายเหตุอนุมัติ:' : 'เหตุผลที่ไม่อนุมัติ:', status === 'APPROVED' ? 'อนุมัติ' : 'ไม่อนุมัติ');
    if (note === null) return;

    await sb.from('leaves').update({ status, note }).eq('id', id);

    if (status === 'APPROVED') {
        const targetEmp = state.users.find(u => u.id === lv.userId);
        if (targetEmp) {
            const days = Number(lv.days) || 0;
            const updates = {};
            if (lv.type === 'ลาพักร้อน') updates.quota_annual = Math.max(0, targetEmp.leaveQuotas.annual - days);
            if (lv.type === 'ลาป่วย') updates.quota_sick = Math.max(0, targetEmp.leaveQuotas.sick - days);
            if (lv.type === 'ลากิจ') updates.quota_personal = Math.max(0, targetEmp.leaveQuotas.personal - days);
            if (Object.keys(updates).length) {
                await sb.from('employees').update(updates).eq('id', targetEmp.id);
            }
        }
    }
    showToast(status === 'APPROVED' ? 'อนุมัติใบลาแล้ว' : 'ปฏิเสธใบลาแล้ว', 'success');
    await refreshFromSupabase();
}

function renderLeavesSection() {
    const canApprove = currentUser.permissions.approve_leave;
    const box = document.getElementById('manager-approval-box');
    if (canApprove) {
        box.classList.remove('hidden');
        const pending = state.leaves.filter(l => l.status === 'PENDING');
        document.getElementById('pending-badge').textContent = `${pending.length} รออนุมัติ`;
        document.getElementById('approval-queue-list').innerHTML = pending.length ? pending.map(l => `
            <div class="p-4 rounded-xl bg-white border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <div class="font-bold text-slate-900">${l.userName} • ${l.type} (${l.days} วัน)</div>
                    <div class="text-xs text-slate-500">${l.startDate} ถึง ${l.endDate} — เหตุผล: ${l.reason}</div>
                </div>
                <div class="flex gap-2">
                    <button type="button" onclick="decideLeave('${l.id}', 'APPROVED')" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">อนุมัติ</button>
                    <button type="button" onclick="decideLeave('${l.id}', 'REJECTED')" class="px-3.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold">ไม่อนุมัติ</button>
                </div>
            </div>
        `).join('') : '<p class="text-xs text-amber-800">ไม่มีใบลารออนุมัติ</p>';
    } else {
        box.classList.add('hidden');
    }

    const rows = canApprove ? state.leaves : state.leaves.filter(l => l.userId === currentUser.id);
    document.getElementById('leave-history-body').innerHTML = rows.map(l => {
        const badge = l.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700'
            : l.status === 'REJECTED' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700';
        const text = l.status === 'APPROVED' ? 'อนุมัติแล้ว' : l.status === 'REJECTED' ? 'ไม่อนุมัติ' : 'รออนุมัติ';
        return `
            <tr>
                <td class="py-3 px-3 font-medium text-slate-800">${l.userName}</td>
                <td class="py-3 px-3 text-slate-700">${l.type}</td>
                <td class="py-3 px-3 text-xs text-slate-600">${l.startDate} ถึง ${l.endDate} (${l.days} วัน)</td>
                <td class="py-3 px-3 text-xs text-slate-500">${l.reason}${l.approverNote ? `<br><span class="text-brand">หมายเหตุ: ${l.approverNote}</span>` : ''}</td>
                <td class="py-3 px-3"><span class="px-2.5 py-1 rounded-full text-xs font-semibold ${badge}">${text}</span></td>
            </tr>
        `;
    }).join('') || '<tr><td colspan="5" class="py-6 text-center text-slate-400">ยังไม่มีประวัติการขอลา</td></tr>';
}

function renderPayrollSection() {
    const editor = document.getElementById('hr-payroll-editor');
    if (currentUser.permissions.manage_payroll) {
        editor.classList.remove('hidden');
        const sel = document.getElementById('pay-emp-select');
        const prev = sel.value || state.users[0]?.id;
        sel.innerHTML = state.users.map(u => `<option value="${u.id}" ${u.id === prev ? 'selected' : ''}>${u.fullName} (${u.position})</option>`).join('');
        loadEmployeeBaseSalary();
    } else {
        editor.classList.add('hidden');
    }

    const list = currentUser.permissions.manage_payroll
        ? state.payrolls
        : state.payrolls.filter(p => p.userId === currentUser.id);

    document.getElementById('payroll-cards-list').innerHTML = list.map(p => `
        <div onclick="selectPayslip('${p.id}')" class="cursor-pointer p-4 rounded-xl border border-slate-200 hover:border-brand bg-slate-50/60 transition">
            <div class="flex justify-between items-start">
                <div>
                    <div class="font-bold text-slate-900">${p.userName}</div>
                    <div class="text-xs text-slate-500">รอบเดือน: ${p.month}</div>
                </div>
                <div class="text-right">
                    <div class="text-xs text-slate-400">รับสุทธิ</div>
                    <div class="text-lg font-bold text-emerald-700">${Number(p.netPay).toLocaleString()} บาท</div>
                </div>
            </div>
            <div class="mt-2 pt-2 border-t border-slate-200/70 flex justify-between text-xs text-slate-500">
                <span>รายได้รวม: ${Number(p.totalEarnings).toLocaleString()}</span>
                <span>หักรวม: ${Number(p.totalDeductions).toLocaleString()}</span>
            </div>
        </div>
    `).join('') || '<p class="text-sm text-slate-400">ยังไม่มีสลิปเงินเดือน</p>';
}

function loadEmployeeBaseSalary() {
    const emp = state.users.find(u => u.id === document.getElementById('pay-emp-select').value) || state.users[0];
    if (!emp) return;
    document.getElementById('pay-base-salary').value = emp.baseSalary;
    recalculatePayrollPreview();
}

function calculatePayrollMath() {
    const base = Number(document.getElementById('pay-base-salary').value) || 0;
    const hourly = base / 30 / 8;
    const ot15 = Number(document.getElementById('pay-ot-15').value) || 0;
    const ot20 = Number(document.getElementById('pay-ot-20').value) || 0;
    const ot30 = Number(document.getElementById('pay-ot-30').value) || 0;
    const otPay = Math.round(hourly * (ot15 * 1.5 + ot20 * 2.0 + ot30 * 3.0));
    const bonus = Number(document.getElementById('pay-bonus-amount').value) || 0;
    const sso = Number(document.getElementById('pay-sso-amount').value) || 0;
    const otherDeduct = Number(document.getElementById('pay-other-deduct').value) || 0;

    const totalEarnings = base + otPay + bonus;
    const totalDeductions = sso + otherDeduct;
    const netPay = totalEarnings - totalDeductions;
    return { base, hourly, otPay, bonus, totalEarnings, totalDeductions, netPay };
}

function recalculatePayrollPreview() {
    const m = calculatePayrollMath();
    document.getElementById('pay-hourly-rate').value = `${m.hourly.toFixed(2)} บาท/ชม.`;
    document.getElementById('prev-earnings').textContent = `${m.totalEarnings.toLocaleString()} บาท`;
    document.getElementById('prev-deductions').textContent = `${m.totalDeductions.toLocaleString()} บาท`;
    document.getElementById('prev-net').textContent = `${m.netPay.toLocaleString()} บาท`;
}

async function savePayrollRecord() {
    const emp = state.users.find(u => u.id === document.getElementById('pay-emp-select').value);
    if (!emp) return;
    const m = calculatePayrollMath();
    const month = document.getElementById('payroll-month').value;

    const { error } = await sb.from('payrolls').insert({
        id: 'pay_' + Date.now(),
        emp_id: emp.id,
        emp_name: emp.fullName,
        pay_month: month,
        base_salary: m.base,
        total_earnings: m.totalEarnings,
        total_deductions: m.totalDeductions,
        net_pay: m.netPay
    });
    if (error) return showToast('บันทึกสลิปไม่สำเร็จ: ' + error.message, 'error');
    showToast(`ออกสลิปเงินเดือนให้ ${emp.fullName} เรียบร้อย`, 'success');
    await refreshFromSupabase();
    selectPayslip(state.payrolls[0]?.id);
}

function selectPayslip(id) {
    const p = state.payrolls.find(x => x.id === id);
    if (!p) return;
    document.getElementById('slip-detail-content').innerHTML = `
        <div class="grid grid-cols-2 gap-4 text-xs mb-4">
            <div><span class="text-slate-400">พนักงาน:</span> <strong class="text-slate-900">${p.userName}</strong></div>
            <div><span class="text-slate-400">งวดเดือน:</span> <strong class="text-slate-900">${p.month}</strong></div>
        </div>
        <div class="border-t border-b border-slate-200 py-3 space-y-2 text-xs">
            <div class="flex justify-between"><span>ฐานเงินเดือน</span><span>${Number(p.baseSalary).toLocaleString()} บาท</span></div>
            <div class="flex justify-between"><span>รายได้รวม (รวม OT / เงินเพิ่ม)</span><span class="text-emerald-700 font-semibold">${Number(p.totalEarnings).toLocaleString()} บาท</span></div>
            <div class="flex justify-between"><span>รายการหักรวม</span><span class="text-rose-700 font-semibold">-${Number(p.totalDeductions).toLocaleString()} บาท</span></div>
        </div>
        <div class="flex justify-between items-center pt-3">
            <span class="font-bold text-slate-900">เงินเดือนรับสุทธิ</span>
            <span class="text-xl font-bold text-brand">${Number(p.netPay).toLocaleString()} บาท</span>
        </div>
    `;
}

document.getElementById('announcement-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    const { error } = await sb.from('announcements').insert({
        id: 'ann_' + Date.now(),
        title: document.getElementById('ann-title').value.trim(),
        content: document.getElementById('ann-content').value.trim(),
        author: `${currentUser.fullName} (${currentUser.roleLabel})`,
        post_date: new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })
    });
    if (error) return showToast('โพสต์ประกาศไม่สำเร็จ: ' + error.message, 'error');
    this.reset();
    showToast('เผยแพร่ประกาศเรียบร้อย', 'success');
    await refreshFromSupabase();
});

function renderAnnouncements() {
    const canPost = currentUser.permissions.approve_leave || currentUser.permissions.manage_employees;
    document.getElementById('ann-creator-box').classList.toggle('hidden', !canPost);

    document.getElementById('dash-announcements-list').innerHTML = state.announcements.slice(0, 3).map(n => `
        <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60">
            <div class="font-bold text-slate-900 text-sm">${n.title}</div>
            <p class="text-xs text-slate-600 mt-1">${n.content}</p>
            <div class="text-[11px] text-slate-400 mt-1.5">โดย ${n.author} • ${n.date}</div>
        </div>
    `).join('') || '<p class="text-xs text-slate-400">ยังไม่มีประกาศ</p>';

    document.getElementById('announcements-full-list').innerHTML = state.announcements.map(n => `
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div class="font-bold text-slate-900 text-base">${n.title}</div>
            <p class="text-sm text-slate-600 mt-1.5 whitespace-pre-line">${n.content}</p>
            <div class="text-xs text-slate-400 mt-3">เผยแพร่โดย ${n.author} • ${n.date}</div>
        </div>
    `).join('') || '<p class="text-sm text-slate-400">ยังไม่มีประกาศ</p>';
}

document.getElementById('new-employee-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    const fullName = document.getElementById('emp-fullname').value.trim();
    const position = document.getElementById('emp-position').value.trim();
    const baseSalary = Number(document.getElementById('emp-salary').value) || 20000;

    const { error } = await sb.from('employees').insert({
        id: 'emp_' + Date.now(),
        full_name: fullName,
        position,
        role: 'พนักงาน',
        base_salary: baseSalary,
        quota_annual: 6,
        quota_sick: 30,
        quota_personal: 3
    });
    if (error) return showToast('เพิ่มพนักงานไม่สำเร็จ: ' + error.message, 'error');
    this.reset();
    document.getElementById('emp-salary').value = 25000;
    showToast('เพิ่มพนักงานลง Supabase เรียบร้อย', 'success');
    await refreshFromSupabase();
});

function renderEmployeesSection() {
    document.getElementById('employees-directory-list').innerHTML = state.users.map(u => `
        <div class="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center">
            <div>
                <div class="font-bold text-slate-900">${u.fullName}</div>
                <div class="text-xs text-slate-500">${u.position} • ${u.roleLabel}</div>
            </div>
            <div class="text-right">
                <div class="text-xs text-slate-400">ฐานเงินเดือน</div>
                <div class="font-bold text-brand">${Number(u.baseSalary).toLocaleString()} บาท</div>
            </div>
        </div>
    `).join('');
}

function loadBrandingForm() {
    document.getElementById('brand-name-input').value = state.branding.companyName;
    document.getElementById('brand-slogan-input').value = state.branding.slogan;
    document.getElementById('brand-color-input').value = state.branding.primaryColor;
    document.getElementById('office-lat-input').value = state.branding.officeLat;
    document.getElementById('office-lng-input').value = state.branding.officeLng;
}

function handleLogoFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { tempLogoBase64 = ev.target.result; };
    reader.readAsDataURL(file);
}

function saveBrandingSettings() {
    state.branding = {
        companyName: document.getElementById('brand-name-input').value.trim() || 'Nexus HR-ERP',
        slogan: document.getElementById('brand-slogan-input').value.trim(),
        primaryColor: document.getElementById('brand-color-input').value,
        logoBase64: tempLogoBase64,
        officeLat: Number(document.getElementById('office-lat-input').value) || 16.4419,
        officeLng: Number(document.getElementById('office-lng-input').value) || 102.8360
    };
    localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(state.branding));
    applyBranding();
    showToast('บันทึกการตั้งค่าแบรนด์เรียบร้อย', 'success');
}

function updateClocks() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('th-TH', { hour12: false });
    const dateStr = now.toLocaleDateString('th-TH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    ['live-clock', 'att-clock'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = timeStr;
    });
    ['live-date', 'att-date'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = dateStr;
    });
}

setInterval(updateClocks, 1000);
updateClocks();
applyBranding();
refreshFromSupabase();
