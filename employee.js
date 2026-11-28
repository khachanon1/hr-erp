let db = loadDB();
let sessionUser = getActiveSession();
if (!sessionUser) window.location.href = 'index.html';

applyThemeAndBrand(db);
let currentCoords = null;

function refreshEmpData() {
    db = loadDB();
    const freshMe = db.users.find(u => u.id === sessionUser.id) || sessionUser;
    document.getElementById('emp-name').textContent = `${freshMe.fullName} • ${freshMe.position}`;
    document.getElementById('leave-quota-text').textContent =
        `โควตาคงเหลือ — พักร้อน: ${freshMe.leaveQuotas.annual} วัน | ลาป่วย: ${freshMe.leaveQuotas.sick} วัน | ลากิจ: ${freshMe.leaveQuotas.personal} วัน`;

    const myAtt = db.attendances.filter(a => a.userId === freshMe.id);
    document.getElementById('my-attendance-list').innerHTML = myAtt.map(a => `
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-800">${a.date} (${a.note})</div>
            <div class="text-emerald-700">เข้า: ${a.inTime} — ${a.inGps}</div>
            <div class="text-rose-700">ออก: ${a.outTime ? `${a.outTime} — ${a.outGps}` : 'ยังไม่ลงเวลาออก'}</div>
        </div>
    `).join('') || '<p class="text-slate-400">ยังไม่มีประวัติลงเวลา</p>';

    const myLeaves = db.leaves.filter(l => l.userId === freshMe.id);
    document.getElementById('my-leave-list').innerHTML = myLeaves.map(l => {
        const badge = l.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700'
            : l.status === 'REJECTED' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700';
        const label = l.status === 'APPROVED' ? 'อนุมัติแล้ว' : l.status === 'REJECTED' ? 'ไม่อนุมัติ' : 'รออนุมัติจากหัวหน้า';
        return `
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-start gap-2">
                <div>
                    <div class="font-bold text-slate-800">${l.type} (${l.days} วัน)</div>
                    <div class="text-slate-500">${l.startDate} ถึง ${l.endDate} — ${l.reason}</div>
                    ${l.approverNote ? `<div class="text-brand mt-0.5">หัวหน้า: ${l.approverNote}</div>` : ''}
                </div>
                <span class="px-2.5 py-1 rounded-full font-semibold shrink-0 ${badge}">${label}</span>
            </div>
        `;
    }).join('') || '<p class="text-slate-400">ยังไม่มีประวัติการลา</p>';

    const mySlips = db.payrolls.filter(p => p.userId === freshMe.id);
    document.getElementById('my-payslip-list').innerHTML = mySlips.map(p => `
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div class="flex justify-between font-bold text-slate-900">
                <span>รอบเดือน ${p.month}</span>
                <span class="text-emerald-700">รับสุทธิ ${p.netPay.toLocaleString()} บาท</span>
            </div>
            <div class="text-slate-500 mt-1">ฐาน ${p.baseSalary.toLocaleString()} | รายได้รวม ${p.totalEarnings.toLocaleString()} | หัก ${p.totalDeductions.toLocaleString()}</div>
        </div>
    `).join('') || '<p class="text-slate-400">ยังไม่มีสลิปเงินเดือน</p>';

    renderAnnouncementsBox('emp-announcements', db.announcements);
}

function setGPSDisplay(lat, lng, tag) {
    const dist = calcDistanceMeters(lat, lng, db.branding.officeLat, db.branding.officeLng);
    const inOffice = dist <= 500;
    currentCoords = `${lat.toFixed(5)}, ${lng.toFixed(5)} (${inOffice ? 'ในพื้นที่สำนักงาน' : 'นอกพื้นที่'})`;
    document.getElementById('gps-status').textContent = `พิกัด: ${lat.toFixed(5)}, ${lng.toFixed(5)} ${tag}`;
    document.getElementById('gps-dist').textContent = `ระยะห่างจากออฟฟิศ: ${dist} เมตร (${inOffice ? 'ในรัศมี' : 'นอกรัศมี'})`;
}

function useMockOfficeGPS() {
    setGPSDisplay(Number(db.branding.officeLat), Number(db.branding.officeLng), '[จำลอง]');
}

function initGPS() {
    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            pos => setGPSDisplay(pos.coords.latitude, pos.coords.longitude, '[GPS จริง]'),
            () => useMockOfficeGPS()
        );
    } else {
        useMockOfficeGPS();
    }
}

function clockAction(type) {
    if (!currentCoords) useMockOfficeGPS();
    const now = new Date();
    const dateStr = now.toLocaleDateString('th-TH');
    const timeStr = now.toLocaleTimeString('th-TH', { hour12: false });
    const note = document.getElementById('att-note').value.trim() || '-';

    let row = db.attendances.find(a => a.userId === sessionUser.id && a.date === dateStr);
    if (type === 'IN') {
        if (row) return alert('วันนี้คุณกดเข้างานไปแล้ว');
        db.attendances.unshift({
            id: 'att_' + Date.now(), userId: sessionUser.id, userName: sessionUser.fullName,
            date: dateStr, inTime: timeStr, inGps: currentCoords, outTime: null, outGps: null, note
        });
        alert('บันทึกเวลาเข้างานและพิกัด GPS เรียบร้อย');
    } else {
        if (!row) return alert('กรุณากดเข้างานก่อน');
        row.outTime = timeStr;
        row.outGps = currentCoords;
        alert('บันทึกเวลาออกงานและพิกัด GPS เรียบร้อย');
    }
    document.getElementById('att-note').value = '';
    saveDB(db);
    refreshEmpData();
}

document.getElementById('leave-form').addEventListener('submit', function(e) {
    e.preventDefault();
    db.leaves.unshift({
        id: 'lv_' + Date.now(),
        userId: sessionUser.id,
        userName: sessionUser.fullName,
        type: document.getElementById('leave-type').value,
        startDate: document.getElementById('leave-start').value,
        endDate: document.getElementById('leave-end').value,
        days: parseFloat(document.getElementById('leave-days').value),
        reason: document.getElementById('leave-reason').value.trim(),
        status: 'PENDING',
        approverNote: ''
    });
    saveDB(db);
    this.reset();
    document.getElementById('leave-days').value = 1;
    refreshEmpData();
    alert('ส่งใบลาให้หัวหน้างานเรียบร้อยแล้ว');
});

initGPS();
refreshEmpData();