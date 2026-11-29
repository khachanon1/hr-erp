# Modular HR-ERP System (Supabase)

ระบบ HR-ERP แบบแยกไฟล์แยกหน้า รองรับการปรับแต่ง (Customize) สำหรับหลายบริษัท เชื่อมต่อกับ Supabase

## โครงสร้างไฟล์

- `index.html` — เปลี่ยนเส้นทางไปหน้า `login.html` อัตโนมัติ (รองรับ GitHub Pages)
- `login.html` — หน้าเข้าสู่ระบบ
- `attendance.html` — หน้าลงเวลาเข้า-ออกงานพร้อมจับพิกัด GPS และคำนวณระยะทาง
- `leave.html` — หน้ายื่นคำขอลาและดูประวัติการลาของพนักงาน
- `approvals.html` — หน้าอนุมัติใบลาสำหรับหัวหน้างาน
- `payroll.html` — หน้าคำนวณเงินเดือน OT และรายการรับ/หักแบบกำหนดเองตาม HR
- `announcements.html` — หน้าประกาศข่าวสารภายในบริษัท
- `admin.html` — หน้าตั้งค่าพิกัด GPS บริษัท และกำหนดสิทธิ์พนักงานรายบุคคล
- `js/config.js` — ตั้งค่า `SUPABASE_URL` และ `SUPABASE_ANON_KEY`
- `js/auth.js` — ตรวจสอบ Session และสิทธิ์ผู้ใช้งาน (RBAC + Custom Permissions)
- `js/layout.js` — แสดง Navbar และเมนูตามสิทธิ์ในแต่ละหน้า
- `supabase/schema.sql` — คำสั่ง SQL สร้างตารางและ Policy บน Supabase

## วิธีใช้งานหลัง Import เข้า GitHub

1. แก้ไขค่า `SUPABASE_URL` และ `SUPABASE_ANON_KEY` ในไฟล์ `js/config.js`
2. รันคำสั่งใน `supabase/schema.sql` บน Supabase SQL Editor
3. สร้างบัญชีใน Supabase Authentication > Users แล้วเพิ่มข้อมูลใน `companies`, `roles_permissions`, `leave_types` และ `users_profiles`
4. เปิดใช้งาน GitHub Pages หรือรันผ่าน Local Server (แนะนำให้ใช้ HTTPS หรือ `localhost` เพื่อให้เบราว์เซอร์อนุญาตให้ใช้ GPS ได้)
