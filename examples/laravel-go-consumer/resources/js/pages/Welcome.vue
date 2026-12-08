<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@flipozo/admin-ui';

defineProps<{
    laravelVersion: string;
}>();
</script>

<template>
    <div class="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
        <Card class="w-full max-w-lg">
            <CardHeader>
                <CardTitle>Laravel Go + @flipozo/admin-ui</CardTitle>
                <CardDescription>
                    Running Laravel for Go {{ laravelVersion }} with Inertia v3, Vue 3, and Tailwind CSS v4.
                </CardDescription>
            </CardHeader>
            <CardContent class="flex flex-wrap gap-3">
                <Link href="/admin">
                    <Button>Open Admin Console</Button>
                </Link>
                <Link href="/login">
                    <Button variant="outline">Sign In</Button>
                </Link>
            </CardContent>
        </Card>
    </div>
</template>
