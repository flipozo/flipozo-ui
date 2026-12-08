<script setup lang="ts">
import { computed } from 'vue';
import { Link, useForm } from '@inertiajs/vue3';
import {
    Button,
    FormField,
    FormSection,
    Input,
    PageHeader,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@flipozo/admin-ui';
import AdminShell from '@/layouts/AdminShell.vue';

const props = defineProps<{
    user?: {
        id: number;
        name: string;
        email: string;
        role: string;
        status: string;
    };
}>();

const isEdit = computed(() => Boolean(props.user));

const form = useForm({
    name: props.user?.name ?? '',
    email: props.user?.email ?? '',
    role: props.user?.role ?? 'editor',
    status: props.user?.status ?? 'active',
    password: '',
});

function submit() {
    if (props.user) {
        form.put(`/admin/users/${props.user.id}`);
    } else {
        form.post('/admin/users');
    }
}
</script>

<template>
    <AdminShell
        :breadcrumbs="[
            { label: 'Admin', href: '/admin' },
            { label: 'Users', href: '/admin/users' },
            { label: isEdit ? 'Edit' : 'Create' },
        ]"
    >
        <div class="space-y-6">
            <PageHeader
                :title="isEdit ? 'Edit User' : 'Create User'"
                description="Validated by Laravel Go validation structs."
            >
                <template #actions>
                    <Link href="/admin/users">
                        <Button variant="outline" size="sm">Back to Users</Button>
                    </Link>
                </template>
            </PageHeader>

            <form class="max-w-2xl space-y-6" @submit.prevent="submit">
                <FormSection title="User Details" description="Account identity and role.">
                    <FormField label="Name" required :error="form.errors.name">
                        <template #default="{ id, invalid, describedBy }">
                            <Input
                                :id="id"
                                v-model="form.name"
                                :invalid="invalid"
                                :aria-describedby="describedBy"
                            />
                        </template>
                    </FormField>

                    <FormField label="Email" required :error="form.errors.email">
                        <template #default="{ id, invalid, describedBy }">
                            <Input
                                :id="id"
                                v-model="form.email"
                                type="email"
                                :invalid="invalid"
                                :aria-describedby="describedBy"
                            />
                        </template>
                    </FormField>

                    <div class="grid gap-4 sm:grid-cols-2">
                        <FormField label="Role" required :error="form.errors.role">
                            <template #default="{ id, invalid }">
                                <Select v-model="form.role">
                                    <SelectTrigger :id="id" :invalid="invalid">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="admin">Admin</SelectItem>
                                        <SelectItem value="editor">Editor</SelectItem>
                                        <SelectItem value="viewer">Viewer</SelectItem>
                                    </SelectContent>
                                </Select>
                            </template>
                        </FormField>

                        <FormField label="Status" required :error="form.errors.status">
                            <template #default="{ id, invalid }">
                                <Select v-model="form.status">
                                    <SelectTrigger :id="id" :invalid="invalid">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </template>
                        </FormField>
                    </div>

                    <FormField
                        v-if="!isEdit"
                        label="Password"
                        required
                        help="Minimum 8 characters."
                        :error="form.errors.password"
                    >
                        <template #default="{ id, invalid, describedBy }">
                            <Input
                                :id="id"
                                v-model="form.password"
                                type="password"
                                :invalid="invalid"
                                :aria-describedby="describedBy"
                            />
                        </template>
                    </FormField>

                    <div class="flex justify-end gap-2 pt-2">
                        <Link href="/admin/users">
                            <Button variant="outline">Cancel</Button>
                        </Link>
                        <Button type="submit" :loading="form.processing">
                            {{ isEdit ? 'Save Changes' : 'Create User' }}
                        </Button>
                    </div>
                </FormSection>
            </form>
        </div>
    </AdminShell>
</template>
