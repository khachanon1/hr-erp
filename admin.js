let db = loadDB();
const sessionUser = getActiveSession();
if (!sessionUser) window.location.href = 'index.html';
if (!sessionUser.permissions.manage_users && !sessionUser.permissions.manage_payroll && !sessionUser.permissions.manage_branding) {
    alert('บัญชีนี้ไม่มีสิทธิ์เข้าหน้าแอดมิน');
    window.location.href = 'employee.html';
}

let tempLogo = db.branding.logoBase64 || '';
applyThemeAndBrand(db);
document.getElementById('adm-name').textContent = `${sessionUser.fullName} • ${sessionUser.position}`;

function renderAdmin() {
    db = loadDB();
    const keys = ['approve_leave', 'manage_payroll', 'post_announcement', 'manage_users', 'manage_branding'];
    document.getElementById('perm-tbody').innerHTML = db.users.map(u => `
        <tr>
            <td class="py-2.5 px-2 font-semibold text-slate-800">${u.fullName} <span class="text-slate-400">(@${u.username})</span></td>
            <td class="py-2.5 px-2">${u.baseSalary.toLocaleString()} ฿</td>
            ${keys.map(k => `
                <td class="py-2.5 px-2 text-center">
                    <input type="checkbox" ${u.permissions[k] ? 'checked' : ''} onchange="togglePerm('${u.id}', '${k}')">
                </td>
            `).join('')}
        </tr>
    `).join('');

    document.getElementById('pay-user').innerHTML = db.users.map(u => `<option value="${u.id}">${u.fullName}</option>`).join('');
    syncSalary();

    document.getElementById('cfg-name').value = db.branding.companyName;
    document.getElementById('cfg-slogan').value = db.branding.slogan;
    document.getElementById('cfg-color').value = db.branding.primaryColor;
}

function togglePerm(userId, key) {
    db = loadDB();
    const u = db.users.find(x => x.id === userId);
    if (!u) return;
    u.permissions[key] = !u.permissions[key];
    saveDB(db);
    alert('อัปเดตสิทธิ์เรียบร้อย');
}

document.getElementById('add-emp-form').addEventListener('submit', function(e) {
    e.preventDefault();
    db = loadDB();
    db.users.push({
        id: 'u_' + Date.now(),
        fullName: document.getElementById('emp-fullname').value.trim(),
        username: document.getElementById('emp-username').value.trim(),
        password: '123',
        position: document.getElementById('emp-pos').value.trim(),
        baseSalary: Number(document.getElementById('emp-salary').value) || 20000,
        leaveQuotas: { annual: 6, sick: 30, personal: 3 },
        permissions: { approve_leave: false, manage_payroll: false, post_announcement: false, manage_users: false, manage_branding: false }
    });
    saveDB(db);
    this.reset();
    renderAdmin();
    alert('เพิ่มพนักงานเรียบร้อย (รหัสผ่านเริ่มต้น: 123)');
});

function syncSalary() {
    const uid = document.getElementById('pay-user').value;
    const u = db.users.find(x => x.id === uid);
    if (u) document.getElementById('pay-base').value = u.baseSalary;
}

function createPayroll() {
    db = loadDB();
    const u = db.users.find(x => x.id === document.getElementById('pay-user').value);
    const base = Number(document.getElementById('pay-base').value) || 0;
    const otHrs = Number(document.getElementById('pay-ot-hrs').value) || 0;
    const otAmt = Math.round((base / 30 / 8) * 1.5 * otHrs);
    const extraLabel = document.getElementById('pay-extra-label').value.trim() || 'เงินเพิ่ม';
    const extraAmt = Number(document.getElementById('pay-extra-amt').value) || 0;
    const deductAmt = Number(document.getElementById('pay-deduct-amt').value) || 0;

    const earnings = [{ label: 'เงินเดือนพื้นฐาน', amount: base }];
    if (otAmt > 0) earnings.push({ label: `ค่า OT (${otHrs} ชม.)`, amount: otAmt });
    if (extraAmt > 0) earnings.push({ label: extraLabel, amount: extraAmt });

    const deductions = deductAmt > 0 ? [{ label: 'รายการหักตาม HR ระบุ', amount: deductAmt }] : [];
    const totalEarnings = earnings.reduce((s, i) => s + i.amount, 0);
    const netPay = totalEarnings - deductAmt;

    db.payrolls.unshift({
        id: 'pay_' + Date.now(),
        month: document.getElementById('pay-month').value.trim() || 'ปัจจุบัน',
        userId: u.id, userName: u.fullName, position: u.position,
        baseSalary: base, earnings, deductions,
        totalEarnings, totalDeductions: deductAmt, netPay
    });
    saveDB(db);
    alert(`ออกสลิปให้ ${u.fullName} เรียบร้อย (รับสุทธิ ${netPay.toLocaleString()} บาท)`);
}

function onLogoChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { tempLogo = ev.target.result; };
    reader.readAsDataURL(file);
}

function saveBrandConfig() {
    db = loadDB();
    const hex = document.getElementById('cfg-color').value;
    db.branding.companyName = document.getElementById('cfg-name').value.trim() || 'HR-ERP';
    db.branding.slogan = document.getElementById('cfg-slogan').value.trim();
    db.branding.primaryColor = hex;
    db.branding.primaryHover = hex;
    db.branding.primaryLight = hex + '18';
    db.branding.logoBase64 = tempLogo;
    saveDB(db);
    applyThemeAndBrand(db);
    alert('บันทึกแบรนด์และธีมสีเรียบร้อย');
}

document.getElementById('adm-ann-form').addEventListener('submit', function(e) {
    e.preventDefault();
    db = loadDB();
    db.announcements.unshift({
        id: 'ann_' + Date.now(),
        title: document.getElementById('adm-ann-title').value.trim(),
        category: 'ประกาศบริษัท',
        content: document.getElementById('adm-ann-content').value.trim(),
        author: sessionUser.fullName,
        date: new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })
    });
    saveDB(db);
    this.reset();
    alert('เผยแพร่ประกาศเรียบร้อย');
});

renderAdmin();