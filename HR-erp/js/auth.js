const AuthService = {
    async requireAuth(requiredPermission = null) {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (!session) {
            window.location.href = 'login.html';
            return null;
        }

        const { data: profile, error } = await supabaseClient
            .from('users_profiles')
            .select('*, roles_permissions(*), companies(*)')
            .eq('id', session.user.id)
            .single();

        if (error || !profile) {
            alert('ไม่พบข้อมูลโปรไฟล์พนักงานในระบบ');
            return null;
        }

        const basePerms = profile.roles_permissions?.permissions || {};
        const customPerms = profile.custom_permissions || {};
        const permissions = { ...basePerms, ...customPerms };

        if (requiredPermission && !permissions[requiredPermission]) {
            alert('คุณไม่มีสิทธิ์เข้าใช้งานหน้านี้');
            window.location.href = 'attendance.html';
            return null;
        }

        return {
            user: session.user,
            profile,
            company: profile.companies,
            permissions
        };
    },

    async logout() {
        await supabaseClient.auth.signOut();
        window.location.href = 'login.html';
    }
};
