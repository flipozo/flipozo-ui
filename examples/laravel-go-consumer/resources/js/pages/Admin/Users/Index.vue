<script setup lang="ts">
import { ref } from 'vue';
import { Link, router } from '@inertiajs/vue3';
import { Pencil, Plus, Trash2 } from 'lucide-vue-next';
import {
    Button,
    ConfirmDialog,
    DataTable,
    PageHeader,
    StatusBadge,
    type DataTableColumn,
    type DataTableFilter,
    type DataTableQueryState,
} from '@flipozo/admin-ui';
import AdminShell from '@/layouts/AdminShell.vue';

export interface UserRow {
    id: number;
    name: string;
    email: string;
    role: string;
    status: string;
    created_at: string;
}

const props = defineProps<{
    users: {
        data: UserRow[];
        current_page: number;
        per_page: number;
        total: number;
    };
}>();

const loading = ref(false);
const deleteDialogOpen = ref(false);
const deletingUser = ref<UserRow | null>(null);
const deleting = ref(false);

const columns: DataTableColumn<UserRow>[] = [
    { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
    { id: 'email', header: 'Email', accessorKey: 'email', sortable: true },
    { id: 'role', header: 'Role', accessorKey: 'role', sortable: true },
    { id: 'status', header: 'Status', accessorKey: 'status', sortable: true },
];

const filters: DataTableFilter[] = [
    {
        key: 'role',
        label: 'Roles',
        options: [
            { label: 'Admin', value: 'admin' },
            { label: 'Editor', value: 'editor' },
            { label: 'Viewer', value: 'viewer' },
        ],
    },
    {
        key: 'status',
        label: 'Statuses',
        options: [
            { label: 'Active', value: 'active' },
            { label: 'Pending', value: 'pending' },
            { label: 'Inactive', value: 'inactive' },
        ],
    },
];

function handleQueryChange(query: DataTableQueryState) {
    loading.value = true;
    router.get(
        '/admin/users',
        {
            page: query.page,
            search: query.search || undefined,
            role: query.filters.role || undefined,
            status: query.filters.status || undefined,
            sortBy: query.sortBy || undefined,
            sortDir: query.sortDir || undefined,
        },
        {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onFinish: () => {
                loading.value = false;
            },
        },
    );
}

function promptDelete(user: UserRow) {
    deletingUser.value = user;
    deleteDialogOpen.value = true;
}

function confirmDelete() {
    if (!deletingUser.value) return;
    deleting.value = true;
    router.delete(`/admin/users/${deletingUser.value.id}`, {
        onFinish: () => {
            deleting.value = false;
            deleteDialogOpen.value = false;
        },
    });
}
</script>

<template>
    <AdminShell :breadcrumbs="[{ label: 'Admin', href: '/admin' }, { label: 'Users' }]">
        <div class="space-y-6">
            <PageHeader title="Users" description="Manage user accounts, roles, and permissions.">
                <template #actions>
                    <Link href="/admin/users/create">
                        <Button size="sm">
                            <Plus class="h-4 w-4" aria-hidden="true" />
                            Add User
                        </Button>
                    </Link>
                </template>
            </PageHeader>

            <DataTable
                :rows="props.users.data"
                :columns="columns"
                :get-row-id="(r) => String(r.id)"
                mode="server"
                :total="props.users.total"
                :page="props.users.current_page"
                :page-size="props.users.per_page"
                :loading="loading"
                :filters="filters"
                search-placeholder="Search users..."
                @query-change="handleQueryChange"
            >
                <template #cell-role="{ value }">
                    <span class="capitalize">{{ value }}</span>
                </template>

                <template #cell-status="{ row }">
                    <StatusBadge :status="row.status" />
                </template>

                <template #actions="{ row }">
                    <div class="inline-flex items-center gap-1">
                        <Link :href="`/admin/users/${row.id}/edit`">
                            <Button variant="ghost" size="icon" :aria-label="`Edit ${row.name}`">
                                <Pencil class="h-4 w-4" aria-hidden="true" />
                            </Button>
                        </Link>
                        <Button
                            variant="ghost"
                            size="icon"
                            :aria-label="`Delete ${row.name}`"
                            @click="promptDelete(row)"
                        >
                            <Trash2 class="h-4 w-4 text-destructive" aria-hidden="true" />
                        </Button>
                    </div>
                </template>
            </DataTable>

            <ConfirmDialog
                v-model:open="deleteDialogOpen"
                title="Delete user"
                :description="`Delete ${deletingUser?.name || 'this user'}? This cannot be undone.`"
                confirm-label="Delete"
                :loading="deleting"
                @confirm="confirmDelete"
            />
        </div>
    </AdminShell>
</template>
