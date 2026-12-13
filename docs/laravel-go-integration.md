# Laravel Go Integration Guide

This design system targets the official **Laravel Go** framework (0.x beta) with **Inertia + Vue 3**.

## Backend Conventions

- Register authenticated admin routes in `routes/web.go`.
- Implement handlers in `handlers/admin/` using `go.laravel.com/web` and `go.laravel.com/inertia`.
- Render Vue pages with `inertia.Render("Admin/Dashboard", inertia.Props{...})`.
- Keep authentication, authorization, CSRF protection, validation structs, and database queries on the Go server. Never send password hashes or sensitive fields in Inertia props.

## Frontend Integration

- Wrap your persistent layout in `<AdminUiProvider :config="adminConfig">` and `<AdminLayout>`.
- Pass `@inertiajs/vue3` `<Link>` inside the `#nav-link` slot so navigation uses Inertia visits without a second client router.
- Trigger logout via `@logout="router.post('/logout')"` (or your app's protected POST logout route), never a GET link.
- Watch `usePage().props.flash` and forward flash messages to `useToast()`.
