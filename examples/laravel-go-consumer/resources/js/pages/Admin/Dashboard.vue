<script setup lang="ts">
import { computed } from 'vue';
import { Link } from '@inertiajs/vue3';
import { Clock, ShieldCheck, UserCheck, Users } from 'lucide-vue-next';
import { Button, DonutChart, PageHeader, StatsCard, type ChartDatum } from '@flipozo/admin-ui';
import AdminShell from '@/layouts/AdminShell.vue';

const props = defineProps<{
    title: string;
    stats: {
        totalUsers: number;
        activeUsers: number;
        adminUsers: number;
        pendingUsers: number;
    };
}>();

const statusDistribution = computed<ChartDatum[]>(() => [
    { label: 'Active', value: props.stats.activeUsers },
    { label: 'Pending', value: props.stats.pendingUsers },
    {
        label: 'Other',
        value: Math.max(0, props.stats.totalUsers - props.stats.activeUsers - props.stats.pendingUsers),
    },
]);
</script>

<template>
    <AdminShell :breadcrumbs="[{ label: 'Admin', href: '/admin' }, { label: 'Dashboard' }]">
        <div class="space-y-6">
            <PageHeader :title="title" description="Live metrics from your Laravel Go SQLite database.">
                <template #actions>
                    <Link href="/admin/users">
                        <Button size="sm">Manage Users</Button>
                    </Link>
                </template>
            </PageHeader>

            <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatsCard title="Total Users" :value="stats.totalUsers" :icon="Users" />
                <StatsCard title="Active Users" :value="stats.activeUsers" :icon="UserCheck" />
                <StatsCard title="Administrators" :value="stats.adminUsers" :icon="ShieldCheck" />
                <StatsCard title="Pending Invites" :value="stats.pendingUsers" :icon="Clock" />
            </div>

            <div class="max-w-xl">
                <DonutChart
                    title="User Status Breakdown"
                    description="Queried directly from SQLite via go.laravel.com/model"
                    :data="statusDistribution"
                />
            </div>
        </div>
    </AdminShell>
</template>
