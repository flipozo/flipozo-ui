<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { Button, ErrorState } from '@flipozo/admin-ui';

defineProps<{
    status?: number;
    message?: string;
}>();
</script>

<template>
    <div class="flex min-h-screen items-center justify-center bg-background p-6">
        <ErrorState
            :title="`Error ${status || 500}`"
            :description="message || 'An unexpected server error occurred.'"
            :show-retry="false"
            class="max-w-md"
        >
            <template #actions>
                <Link href="/">
                    <Button variant="outline" size="sm">Return Home</Button>
                </Link>
            </template>
        </ErrorState>
    </div>
</template>
