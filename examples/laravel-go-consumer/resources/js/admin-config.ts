import { LayoutDashboard, Users } from 'lucide-vue-next';
import type { AdminUiConfig } from '@flipozo/admin-ui';

export const adminConfig: AdminUiConfig = {
    appName: 'Laravel Go Admin',
    storageKey: 'laravel-go-consumer-admin',
    defaultTheme: 'system',
    locale: 'en-US',
    navigation: [
        { id: 'dashboard', label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
        { id: 'users', label: 'Users', href: '/admin/users', icon: Users },
    ],
};
