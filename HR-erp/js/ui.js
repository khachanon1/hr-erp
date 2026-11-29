(function () {
  const NAV_ITEMS = [
    { href: 'index.html', label: 'ภาพรวมระบบ', icon: '📊' },
    { href: 'attendance.html', label: 'ลงเวลา (GPS)', icon: '📍' },
    { href: 'leave.html', label: 'ลางาน', icon: '🗓️' },
    { href: 'payroll.html', label: 'เงินเดือน', icon: '💰' },
    { href: 'announcements.html', label: 'ประกาศบริษัท', icon: '📢' },
    { href: 'admin.html', label: 'ผู้ดูแลระบบ (Admin)', icon: '🛡️' }
  ];

  function injectStyles() {
    if (document.getElementById('hr-erp-theme-style')) return;
    const style = document.createElement('style');
    style.id = 'hr-erp-theme-style';
    style.textContent = `
      :root {
        --bg: #f1f5f9;
        --surface: #ffffff;
        --surface-subtle: #f8fafc;
        --text: #0f172a;
        --text-muted: #64748b;
        --primary: #4f46e5;
        --primary-hover: #4338ca;
        --primary-soft: #eef2ff;
        --border: #e2e8f0;
        --success-bg: #dcfce7;
        --success-text: #15803d;
        --warning-bg: #fef3c7;
        --warning-text: #b45309;
        --danger-bg: #fee2e2;
        --danger-text: #b91c1c;
        --radius-lg: 16px;
        --radius-md: 10px;
        --shadow-sm: 0 1px 3px rgba(15, 23, 42, 0.06);
        --shadow-md: 0 10px 25px -5px rgba(15, 23, 42, 0.06);
      }

      * {
        box-sizing: border-box;
        font-family: 'Inter', 'Noto Sans Thai', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      }

      body {
        margin: 0;
        background: var(--bg);
        color: var(--text);
        line-height: 1.5;
      }

      .app-shell {
        display: flex;
        min-height: 100vh;
      }

      .sidebar {
        width: 256px;
        background: var(--surface);
        border-right: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        position: sticky;
        top: 0;
        height: 100vh;
        z-index: 30;
        transition: transform 0.2s ease;
      }

      .sidebar-brand {
        padding: 20px;
        border-bottom: 1px solid var(--border);
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .brand-badge {
        width: 40px;
        height: 40px;
        border-radius: 12px;
        background: linear-gradient(135deg, #4f46e5, #0ea5e9);
        color: #fff;
        display: grid;
        place-items: center;
        font-size: 20px;
        font-weight: 700;
        box-shadow: 0 6px 14px rgba(79, 70, 229, 0.25);
      }

      .brand-title {
        font-size: 16px;
        font-weight: 700;
        color: var(--text);
      }

      .brand-sub {
        font-size: 12px;
        color: var(--text-muted);
      }

      .sidebar-nav {
        padding: 14px 12px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        flex: 1;
        overflow-y: auto;
      }

      .nav-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 11px 14px;
        border-radius: var(--radius-md);
        text-decoration: none;
        color: var(--text-muted);
        font-size: 14px;
        font-weight: 500;
        transition: all 0.15s ease;
      }

      .nav-item:hover {
        background: var(--surface-subtle);
        color: var(--text);
      }

      .nav-item.active {
        background: var(--primary-soft);
        color: var(--primary);
        font-weight: 600;
      }

      .main-area {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }

      .topbar {
        height: 68px;
        background: rgba(255, 255, 255, 0.9);
        backdrop-filter: blur(8px);
        border-bottom: 1px solid var(--border);
        padding: 0 24px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        position: sticky;
        top: 0;
        z-index: 20;
      }

      .topbar-left {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .menu-toggle {
        display: none;
        width: 38px;
        height: 38px;
        border-radius: 10px;
        border: 1px solid var(--border);
        background: var(--surface);
        font-size: 18px;
        cursor: pointer;
      }

      .page-heading {
        font-size: 18px;
        font-weight: 700;
        margin: 0;
      }

      .topbar-right {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .user-chip {
        text-align: right;
        line-height: 1.25;
      }

      .user-chip-name {
        font-size: 13px;
        font-weight: 600;
      }

      .user-chip-email {
        font-size: 11px;
        color: var(--text-muted);
      }

      .content-wrap {
        padding: 24px;
        max-width: 1280px;
        width: 100%;
        margin: 0 auto;
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 16px;
        margin-bottom: 24px;
      }

      .stat-card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-lg);
        padding: 20px;
        box-shadow: var(--shadow-sm);
      }

      .stat-title {
        font-size: 13px;
        color: var(--text-muted);
        font-weight: 500;
      }

      .stat-num {
        font-size: 28px;
        font-weight: 700;
        margin-top: 8px;
      }

      .card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-lg);
        padding: 22px;
        box-shadow: var(--shadow-sm);
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        margin-bottom: 16px;
        flex-wrap: wrap;
      }

      .card-title {
        margin: 0;
        font-size: 16px;
        font-weight: 700;
      }

      .grid-2 {
        display: grid;
        grid-template-columns: 380px 1fr;
        gap: 20px;
        align-items: start;
      }

      .form-group {
        margin-bottom: 14px;
      }

      .form-label {
        display: block;
        font-size: 13px;
        font-weight: 600;
        margin-bottom: 6px;
        color: var(--text);
      }

      .form-control {
        width: 100%;
        padding: 10px 12px;
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        font-size: 14px;
        background: var(--surface);
        color: var(--text);
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }

      .form-control:focus {
        outline: none;
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);
      }

      .btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px 16px;
        border-radius: var(--radius-md);
        font-size: 14px;
        font-weight: 600;
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text);
        cursor: pointer;
        transition: all 0.15s ease;
      }

      .btn:hover {
        background: var(--surface-subtle);
      }

      .btn-primary {
        background: var(--primary);
        border-color: var(--primary);
        color: #fff;
      }

      .btn-primary:hover {
        background: var(--primary-hover);
      }

      .btn-sm {
        padding: 6px 10px;
        font-size: 12px;
        border-radius: 8px;
      }

      .table-responsive {
        width: 100%;
        overflow-x: auto;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 14px;
      }

      th {
        text-align: left;
        padding: 11px 14px;
        font-size: 12px;
        font-weight: 600;
        color: var(--text-muted);
        background: var(--surface-subtle);
        border-bottom: 1px solid var(--border);
      }

      td {
        padding: 12px 14px;
        border-bottom: 1px solid var(--border);
        vertical-align: middle;
      }

      tr:last-child td {
        border-bottom: none;
      }

      .pill {
        display: inline-flex;
        align-items: center;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
      }

      .pill-success { background: var(--success-bg); color: var(--success-text); }
      .pill-warning { background: var(--warning-bg); color: var(--warning-text); }
      .pill-danger { background: var(--danger-bg); color: var(--danger-text); }

      .alert {
        margin-top: 12px;
        padding: 10px 12px;
        border-radius: var(--radius-md);
        font-size: 13px;
        font-weight: 500;
      }

      .alert-success { background: var(--success-bg); color: var(--success-text); }
      .alert-danger { background: var(--danger-bg); color: var(--danger-text); }

      .backdrop {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.4);
        z-index: 25;
      }

      @media (max-width: 960px) {
        .grid-2 {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 820px) {
        .menu-toggle {
          display: inline-grid;
          place-items: center;
        }
        .sidebar {
          position: fixed;
          left: 0;
          transform: translateX(-100%);
        }
        .sidebar.open {
          transform: translateX(0);
        }
        .backdrop.show {
          display: block;
        }
        .user-chip {
          display: none;
        }
        .content-wrap {
          padding: 16px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function renderShell(pageTitle) {
    injectStyles();
    const currentFile = window.location.pathname.split('/').pop() || 'index.html';
    const existingMain = document.getElementById('pageRoot');
    const innerHtml = existingMain ? existingMain.innerHTML : '';

    document.body.innerHTML = `
      <div class="backdrop" id="mobileBackdrop"></div>
      <div class="app-shell">
        <aside class="sidebar" id="sidebar">
          <div class="sidebar-brand">
            <div class="brand-badge">HR</div>
            <div>
              <div class="brand-title">HR-ERP Cloud</div>
              <div class="brand-sub">Multi-Tenant Workspace</div>
            </div>
          </div>
          <nav class="sidebar-nav">
            ${NAV_ITEMS.map(item => {
              const active = currentFile === item.href ? 'active' : '';
              return `<a class="nav-item ${active}" href="${item.href}"><span>${item.icon}</span><span>${item.label}</span></a>`;
            }).join('')}
          </nav>
        </aside>
        <div class="main-area">
          <header class="topbar">
            <div class="topbar-left">
              <button class="menu-toggle" id="menuToggleBtn" type="button" aria-label="เปิดเมนู">☰</button>
              <h1 class="page-heading">${escapeHtml(pageTitle)}</h1>
            </div>
            <div class="topbar-right">
              <div class="user-chip">
                <div class="user-chip-name" id="headerUserName">กำลังโหลด...</div>
                <div class="user-chip-email" id="headerUserEmail"></div>
              </div>
              <button class="btn btn-sm" id="headerLogoutBtn" type="button">ออกจากระบบ</button>
            </div>
          </header>
          <main class="content-wrap" id="dynamicContent">
            ${innerHtml}
          </main>
        </div>
      </div>
    `;

    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('mobileBackdrop');
    document.getElementById('menuToggleBtn').addEventListener('click', () => {
      sidebar.classList.toggle('open');
      backdrop.classList.toggle('show');
    });
    backdrop.addEventListener('click', () => {
      sidebar.classList.remove('open');
      backdrop.classList.remove('show');
    });
  }

  function escapeHtml(val) {
    return String(val ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&', '<': '<', '>': '>', '"': '"', "'": '''
    }[ch]));
  }

  async function requireSessionAndBindHeader(client) {
    const { data: { session }, error } = await client.auth.getSession();
    if (error || !session) {
      window.location.href = 'login.html';
      return null;
    }

    const { data: profile } = await client
      .from('profiles')
      .select('id, full_name, email, company_id')
      .eq('id', session.user.id)
      .maybeSingle();

    document.getElementById('headerUserName').textContent = profile?.full_name || 'ผู้ใช้งานระบบ';
    document.getElementById('headerUserEmail').textContent = profile?.email || session.user.email;

    document.getElementById('headerLogoutBtn').addEventListener('click', async () => {
      await client.auth.signOut();
      window.location.href = 'login.html';
    });

    return { session, profile };
  }

  window.HrUi = {
    renderShell,
    escapeHtml,
    requireSessionAndBindHeader
  };
})();
