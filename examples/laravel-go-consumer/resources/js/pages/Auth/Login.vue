<script setup lang="ts">
import { useForm } from '@inertiajs/vue3';
import { AuthLayout, Button, Checkbox, FormField, Input } from '@flipozo/admin-ui';

const form = useForm({
    email: '',
    password: '',
    remember: false,
});

function submit() {
    form.post('/login', {
        onFinish: () => form.reset('password'),
    });
}
</script>

<template>
    <AuthLayout
        app-name="Laravel Go Admin"
        title="Sign in"
        description="Authenticate with your workspace credentials."
    >
        <form class="space-y-4" @submit.prevent="submit">
            <FormField label="Email" required :error="form.errors.email">
                <template #default="{ id, invalid, describedBy }">
                    <Input
                        :id="id"
                        v-model="form.email"
                        name="email"
                        type="email"
                        autocomplete="username"
                        spellcheck="false"
                        :invalid="invalid"
                        :aria-describedby="describedBy"
                        placeholder="admin@example.com"
                    />
                </template>
            </FormField>

            <FormField label="Password" required :error="form.errors.password">
                <template #default="{ id, invalid, describedBy }">
                    <Input
                        :id="id"
                        v-model="form.password"
                        name="password"
                        type="password"
                        autocomplete="current-password"
                        :invalid="invalid"
                        :aria-describedby="describedBy"
                    />
                </template>
            </FormField>

            <label class="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox v-model="form.remember" />
                <span>Remember me</span>
            </label>

            <Button type="submit" class="w-full" :loading="form.processing">
                Sign In
            </Button>
        </form>
    </AuthLayout>
</template>
