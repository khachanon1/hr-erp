const LayoutService = {
    render(ctx) {
        const { profile, company, permissions } = ctx;
        const container = document.getElementById('app-layout');

        container.innerHTML = `
            <nav class="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
                <div>
                    <span class="font-bold text-lg text-blue-600">${company.name}</span>
                    <span class="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                        ${profile.roles_permissions?.role_name || 'User'}
                    </span>
                </div>
                <div class="flex items-center gap-4">
                    <span class="text-sm font-medium">${profile.full_name}</span>
                    <button onclick="AuthService.logout()" class="text-sm text-red-600 hover:underline">ออกจากระบบ</button>
                </div>
            </nav>

            <div class="bg-slate-800 text-white px-6 py-2 flex gap-2 overflow-x-auto text-sm">
                <a href="attendance.html" class="px-3 py-1.5 rounded hover:bg-slate-700">📍 ลงเวลา GPS</a>
                <a href="leave.html" class="px-3 py-1.5 rounded hover:bg-slate-700">📝 ขอใบลา</a>
                <a href="announcements.html" class="px-3 py-1.5 rounded hover:bg-slate-700">📢 ประกาศ</a>
                ${permissions.can_approve_leave ? `<a href="approvals.html" class="px-3 py-1.5 rounded hover:bg-slate-700 text-amber-300">✅ อนุมัติใบลา</a>` : ''}
                ${permissions.can_manage_payroll ? `<a href="payroll.html" class="px-3 py-1.5 rounded hover:bg-slate-700 text-emerald-300">💰 เงินเดือน & OT</a>` : ''}
                ${permissions.can_manage_users ? `<a href="admin.html" class="px-3 py-1.5 rounded hover:bg-slate-700 text-purple-300">⚙️ ตั้งค่า & สิทธิ์</a>` : ''}
            </div>
        `;
    }
};
