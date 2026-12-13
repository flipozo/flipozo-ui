# Theming & Design Tokens

`@flipozo/admin-ui` uses CSS custom properties mapped to Tailwind CSS v4 via `@theme inline`.

## Key Tokens

| Token                        | Light Default | Dark Default | Purpose               |
| ---------------------------- | ------------- | ------------ | --------------------- |
| `--admin-background`         | `#f8fafc`     | `#09090b`    | Page canvas           |
| `--admin-foreground`         | `#0f172a`     | `#fafafa`    | Primary text          |
| `--admin-card`               | `#ffffff`     | `#111114`    | Card & header surface |
| `--admin-primary`            | `#4f46e5`     | `#818cf8`    | Brand primary action  |
| `--admin-primary-foreground` | `#ffffff`     | `#09090b`    | Text on primary       |
| `--admin-border`             | `#e2e8f0`     | `#27272a`    | Subtle borders        |
| `--admin-radius`             | `0.5rem`      | `0.5rem`     | Base corner radius    |

## Overriding in Consumer Apps

Override tokens after importing `@flipozo/admin-ui/theme.css`:

```css
:root {
  --admin-primary: #2563eb;
  --admin-ring: #2563eb;
}
```

Always verify WCAG AA contrast (at least 4.5:1 for normal text) when customizing `--admin-primary`.
