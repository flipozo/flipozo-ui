<script setup lang="ts">
import { computed, defineComponent, watch } from 'vue';
import { Link, router, usePage } from '@inertiajs/vue3';
import {
    AdminLayout,
    AdminUiProvider,
    Badge,
    useToast,
    type AdminUser,
    type BreadcrumbItem,
} from '@flipozo/admin-ui';
import { adminConfig } from '@/admin-config';

defineProps<{
    breadcrumbs?: BreadcrumbItem[];
}>();

interface SharedPageProps {
    auth?: { user?: { name: string; email: string; role?: string } | null };
    flash?: { success?: string; error?: string; warning?: string; info?: string };
    [key: string]: unknown;
}

const page = usePage<SharedPageProps>();

const currentPath = computed(() => {
    const raw = page.url || '/';
    const qIdx = raw.indexOf('?');
    return qIdx === -1 ? raw : raw.slice(0, qIdx);
});

const user = computed<AdminUser | undefined>(() => {
    const raw = page.props.auth?.user;
    if (!raw) return undefined;
    return {
        name: raw.name,
        email: raw.email,
        role: raw.role,
    };
});

const FlashBridge = defineComponent({
    setup() {
        const toast = useToast();
        watch(
            () => page.props.flash,
            (flash) => {
                if (!flash) return;
                if (flash.success) toast.success(flash.success);
                if (flash.error) toast.error(flash.error);
                if (flash.warning) toast.warning(flash.warning);
                if (flash.info) toast.info(flash.info);
            },
            { immediate: true, deep: true },
        );
        return () => null;
    },
});
</script>

<template>
    <AdminUiProvider :config="adminConfig">
        <FlashBridge />
        <AdminLayout
            :current-path="currentPath"
            :breadcrumbs="breadcrumbs"
            :user="user"
            @navigate="(href) => router.visit(href)"
            @logout="router.post('/logout')"
            @profile="router.visit('/admin')"
        >
            <template #nav-link="{ item, active, collapsed }">
                <Link
                    :href="item.href || '/'"
                    :aria-current="active ? 'page' : undefined"
                    :class="[
                        'flex h-9 items-center rounded-md text-sm font-medium transition-colors',
                        collapsed ? 'w-full justify-center' : 'justify-between gap-2 px-3',
                        active
                            ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                            : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                    ]"
                >
                    <span class="flex min-w-0 items-center gap-2.5">
                        <component
                            :is="item.icon"
                            v-if="item.icon"
                            class="h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                        <span v-if="!collapsed" class="truncate">{{ item.label }}</span>
                    </span>
                    <Badge
                        v-if="!collapsed && item.badge !== undefined"
                        :variant="active ? 'secondary' : 'outline'"
                        class="px-1.5 py-0 text-[10px]"
                    >
                        {{ item.badge }}
                    </Badge>
                </Link>
            </template>

            <slot />
        </AdminLayout>
    </AdminUiProvider>
</template>
