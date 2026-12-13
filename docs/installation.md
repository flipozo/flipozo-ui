# Installation & Consumer Setup

## 1. Install Package

`@flipozo/admin-ui` is published publicly to the npm registry (`https://registry.npmjs.org`):

```bash
pnpm add @flipozo/admin-ui@0.1.3
```

## 2. Configure Tailwind CSS v4

In your consumer CSS entry (e.g., `resources/css/app.css` or `src/styles/app.css`):

```css
@import 'tailwindcss';
@import '@flipozo/admin-ui/theme.css';
@source "../../node_modules/@flipozo/admin-ui/dist";
```

Adjust the `@source` relative path to match your project's `node_modules` location.
