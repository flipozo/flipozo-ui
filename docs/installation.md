# Installation & Consumer Setup

## 1. Configure Registry (Private GitHub Packages)

Add to `.npmrc` (never commit real tokens):

```ini
@flipozo:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

## 2. Install Package

```bash
pnpm add @flipozo/admin-ui@0.1.0
```

## 3. Configure Tailwind CSS v4

In your consumer CSS entry (e.g., `resources/css/app.css` or `src/styles/app.css`):

```css
@import "tailwindcss";
@import "@flipozo/admin-ui/theme.css";
@source "../../node_modules/@flipozo/admin-ui/dist";
```

Adjust the `@source` relative path to match your project's `node_modules` location.
