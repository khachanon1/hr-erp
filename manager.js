let db = loadDB();
const sessionUser = getActiveSession();
if (!sessionUser) window.location.href = 'index.html';
if (!sessionUser.permissions.approve_leave && !sessionUser.permissions.manage_users) {
    alert('บัญชีนี้ไม่มีสิทธิ์เข้าหน้าหัวหน้างาน');
    window.location.href = 'employee.html';
}

applyThemeAndBrand(db);
document.getElementById('mgr-name').textContent = `${sessionUser.fullName} • ${sessionUser.position}`;

function decideLeave(leaveId, status) {
    db = loadDB();
    const lv = db.leaves.find(x => x.id === leaveId);
    if (!lv) return;
    const note = prompt(status === 'APPROVED' ? 'หมายเหตุอนุมัติ:' : 'เหตุผลที่ไม่อนุมัติ:', status === 'APPROVED' ? 'อนุมัติ' : 'ไม่ผ่านการอนุมัติ');
    if (note === null) return;

    lv.status = status;
    lv.approverNote = note;
    if (status === 'APPROVED') {
        const emp = db.users.find(u => u.id === lv.userId);
        if (emp) {
            if (lv.type === 'ลาพักร้อน') emp.leaveQuotas.annual = Math.max(0, emp.leaveQuotas.annual - lv.days);
            if (lv.type === 'ลาป่วย') emp.leaveQuotas.sick = Math.max(0, emp.leaveQuotas.sick - lv.days);
            if (lv.type === 'ลากิจ') emp.leaveQuotas.personal = Math.max(0, emp.leaveQuotas.personal - lv.days);
        }
    }
    saveDB(db);
    renderManagerPage();
}

function renderManagerPage() {
    db = loadDB();
    const pending = db.leaves.filter(l => l.status === 'PENDING');
    document.getElementById('pending-leaves-box').innerHTML = pending.length ? pending.map(l => `
        <div class="p-4 rounded-xl border border-amber-200 bg-amber-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="text-xs">
                <div class="font-bold text-slate-900 text-sm">${l.userName} — ${l.type} (${l.days} วัน)</div>
                <div class="text-slate-600 mt-0.5">วันที่: ${l.startDate} ถึง ${l.endDate}</div>
                <div class="text-slate-700 mt-0.5">เหตุผล: ${l.reason}</div>
            </div>
            <div class="flex gap-2">
                <button onclick="decideLeave('${l.id}', 'APPROVED')" class="px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold">อนุมัติ</button>
                <button onclick="decideLeave('${l.id}', 'REJECTED')" class="px-3.5 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold">ไม่อนุมัติ</button>
            </div>
        </div>
    `).join('') : '<p class="text-xs text-slate-400">ไม่มีใบลารออนุมัติ</p>';

    document.getElementById('team-attendance-box').innerHTML = db.attendances.map(a => `
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:justify-between gap-1">
            <div><span class="font-bold text-slate-800">${a.userName}</span> (${a.date}) — <span class="text-slate-600">${a.note}</span></div>
            <div class="text-slate-600">เข้า ${a.inTime} [${a.inGps}] | ออก ${a.outTime ? `${a.outTime} [${a.outGps}]` : '-'}</div>
        </div>
    `).join('');

    renderAnnouncementsBox('mgr-announcements', db.announcements);
}

document.getElementById('mgr-ann-form').addEventListener('submit', function(e) {
    e.preventDefault();
    db = loadDB();
    db.announcements.unshift({
        id: 'ann_' + Date.now(),
        title: document.getElementById('mgr-ann-title').value.trim(),
        category: document.getElementById('mgr-ann-cat').value.trim() || 'ประกาศ',
        content: document.getElementById('mgr-ann-content').value.trim(),
        author: sessionUser.fullName,
        date: new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })
    });
    saveDB(db);
    this.reset();
    renderManagerPage();
    alert('เผยแพร่ประกาศเรียบร้อย');
});

renderManagerPage();