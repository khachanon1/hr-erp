-- 1. ตารางข้อมูลบริษัท
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    office_lat DOUBLE PRECISION NOT NULL DEFAULT 13.7563,
    office_lng DOUBLE PRECISION NOT NULL DEFAULT 100.5018,
    allowed_radius_meters INT NOT NULL DEFAULT 200,
    work_start_time TIME NOT NULL DEFAULT '09:00:00',
    work_end_time TIME NOT NULL DEFAULT '18:00:00',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. ตารางสิทธิ์และตำแหน่ง
CREATE TABLE IF NOT EXISTS roles_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    role_name TEXT NOT NULL,
    permissions JSONB NOT NULL DEFAULT '{
        "can_manage_users": false,
        "can_approve_leave": false,
        "can_manage_payroll": false,
        "can_post_announcement": false
    }'::jsonb
);

-- 3. ตารางข้อมูลพนักงาน
CREATE TABLE IF NOT EXISTS users_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    role_id UUID REFERENCES roles_permissions(id) ON DELETE SET NULL,
    manager_id UUID REFERENCES users_profiles(id) ON DELETE SET NULL,
    employee_code TEXT,
    full_name TEXT NOT NULL,
    position TEXT,
    base_salary NUMERIC(12, 2) DEFAULT 0,
    custom_permissions JSONB DEFAULT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ตารางลงเวลาเข้า-ออกงาน (GPS ทั้งเข้าและออก)
CREATE TABLE IF NOT EXISTS attendance_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users_profiles(id) ON DELETE CASCADE,
    work_date DATE NOT NULL DEFAULT CURRENT_DATE,
    clock_in TIMESTAMPTZ,
    clock_in_lat DOUBLE PRECISION,
    clock_in_lng DOUBLE PRECISION,
    clock_in_status TEXT,
    clock_out TIMESTAMPTZ,
    clock_out_lat DOUBLE PRECISION,
    clock_out_lng DOUBLE PRECISION,
    clock_out_status TEXT,
    late_minutes INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. ตารางประเภทการลา
CREATE TABLE IF NOT EXISTS leave_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    max_days_per_year INT NOT NULL DEFAULT 6
);

-- 6. ตารางคำขออนุมัติการลา
CREATE TABLE IF NOT EXISTS leave_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users_profiles(id) ON DELETE CASCADE,
    approver_id UUID REFERENCES users_profiles(id) ON DELETE SET NULL,
    leave_type_id UUID REFERENCES leave_types(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days NUMERIC(4, 1) NOT NULL,
    reason TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    approver_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. ตารางคำนวณเงินเดือนและรายการรับ-หัก
CREATE TABLE IF NOT EXISTS payroll_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users_profiles(id) ON DELETE CASCADE,
    pay_period TEXT NOT NULL,
    base_salary NUMERIC(12, 2) NOT NULL,
    ot_hours NUMERIC(6, 2) DEFAULT 0,
    ot_rate_multiplier NUMERIC(4, 2) DEFAULT 1.5,
    ot_amount NUMERIC(12, 2) DEFAULT 0,
    custom_items JSONB DEFAULT '[]'::jsonb,
    net_salary NUMERIC(12, 2) NOT NULL,
    status TEXT DEFAULT 'draft',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. ตารางประกาศข่าวสาร
CREATE TABLE IF NOT EXISTS announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users_profiles(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    priority TEXT DEFAULT 'normal',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- เปิด RLS ทุกตาราง
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE users_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

-- Policy สำหรับผู้ใช้ที่ Login แล้ว
DROP POLICY IF EXISTS "users_profiles_auth_all" ON users_profiles;
CREATE POLICY "users_profiles_auth_all" ON users_profiles
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "companies_auth_all" ON companies;
CREATE POLICY "companies_auth_all" ON companies
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "roles_permissions_auth_all" ON roles_permissions;
CREATE POLICY "roles_permissions_auth_all" ON roles_permissions
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "attendance_logs_auth_all" ON attendance_logs;
CREATE POLICY "attendance_logs_auth_all" ON attendance_logs
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "leave_types_auth_all" ON leave_types;
CREATE POLICY "leave_types_auth_all" ON leave_types
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "leave_requests_auth_all" ON leave_requests;
CREATE POLICY "leave_requests_auth_all" ON leave_requests
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "payroll_records_auth_all" ON payroll_records;
CREATE POLICY "payroll_records_auth_all" ON payroll_records
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "announcements_auth_all" ON announcements;
CREATE POLICY "announcements_auth_all" ON announcements
    FOR ALL TO authenticated USING (true) WITH CHECK (true);
