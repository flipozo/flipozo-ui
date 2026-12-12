import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'dashboard', component: () => import('@/pages/Dashboard.vue'), meta: { title: 'Dashboard' } },
    { path: '/users', name: 'users', component: () => import('@/pages/Users.vue'), meta: { title: 'Users' } },
    { path: '/users/new', name: 'users.new', component: () => import('@/pages/UserForm.vue'), meta: { title: 'New User' } },
    { path: '/users/:id/edit', name: 'users.edit', component: () => import('@/pages/UserForm.vue'), meta: { title: 'Edit User' } },
    { path: '/products', name: 'products', component: () => import('@/pages/Products.vue'), meta: { title: 'Products' } },
    { path: '/orders', name: 'orders', component: () => import('@/pages/Orders.vue'), meta: { title: 'Orders' } },
    { path: '/settings', name: 'settings', component: () => import('@/pages/Settings.vue'), meta: { title: 'Settings', noPadding: true } },
    { path: '/login', name: 'login', component: () => import('@/pages/Login.vue'), meta: { title: 'Sign In', public: true } },
    { path: '/components', name: 'components', component: () => import('@/pages/Components.vue'), meta: { title: 'Components' } },
    { path: '/charts', name: 'charts', component: () => import('@/pages/Charts.vue'), meta: { title: 'Charts' } },
    { path: '/theme', name: 'theme', component: () => import('@/pages/ThemeLab.vue'), meta: { title: 'Theme Lab' } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/pages/NotFound.vue'), meta: { title: 'Not Found' } },
  ],
})
