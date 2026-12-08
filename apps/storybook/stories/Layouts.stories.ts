import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { LayoutDashboard, Users } from 'lucide-vue-next'
import { AdminLayout, AdminUiProvider, AuthLayout, Button, Input, PageHeader } from '@flipozo/admin-ui'

const meta: Meta = {
  title: 'Layouts/Shells',
  tags: ['autodocs'],
}

export default meta

export const AdminShell: StoryObj = {
  render: () => ({
    components: { AdminUiProvider, AdminLayout, PageHeader, Button },
    setup() {
      const config = {
        appName: 'Storybook Admin',
        storageKey: 'sb-layout',
        navigation: [
          { id: 'dash', label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
          { id: 'users', label: 'Users', href: '/admin/users', icon: Users, badge: '8' },
        ],
      }
      const user = { name: 'Elena Vance', email: 'elena@example.com', role: 'Admin' }
      return { config, user }
    },
    template: `
      <AdminUiProvider :config="config">
        <AdminLayout
          current-path="/admin"
          :breadcrumbs="[{ label: 'Admin', href: '/admin' }, { label: 'Dashboard' }]"
          :user="user"
        >
          <PageHeader title="Dashboard" description="Shared AdminLayout shell." />
        </AdminLayout>
      </AdminUiProvider>
    `,
  }),
}

export const AuthShell: StoryObj = {
  render: () => ({
    components: { AuthLayout, Input, Button },
    template: `
      <AuthLayout app-name="Storybook Admin" title="Sign in" description="Enter your credentials.">
        <div class="space-y-3">
          <Input placeholder="Email" />
          <Input type="password" placeholder="Password" />
          <Button class="w-full">Continue</Button>
        </div>
      </AuthLayout>
    `,
  }),
}
