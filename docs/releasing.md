# Releasing & Versioning

Versioning is managed with [Changesets](https://github.com/changesets/changesets).

## Creating a Release

1. Run `pnpm changeset` and select `@flipozo/admin-ui` and the semver bump (`patch`, `minor`, `major`).
2. Commit the changeset file.
3. On `main`, the GitHub Actions release workflow runs `changeset version` and opens a Version Packages PR, or publishes approved packages to GitHub Packages (`https://npm.pkg.github.com`) using `NODE_AUTH_TOKEN`.

## Consumer Upgrades & Rollback

```bash
pnpm add @flipozo/admin-ui@0.2.0
pnpm build
```

To roll back, pin the previous version in `package.json`, restore `pnpm-lock.yaml`, and redeploy.
