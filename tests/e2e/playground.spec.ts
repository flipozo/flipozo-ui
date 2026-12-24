import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('Playground E2E', () => {
  test('renders dashboard and does not expose dark mode', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Switch to dark mode/i })).toHaveCount(0)
    await expect(page.locator('html')).not.toHaveClass(/dark/)
  })

  test('has no horizontal overflow on 360px mobile viewport and opens mobile drawer', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 780 })
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    )
    expect(hasOverflow).toBe(false)

    await page.getByRole('button', { name: 'Open navigation menu' }).click()
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible()
    const mobileMenu = page.getByRole('navigation', { name: 'Mobile navigation' })
    await mobileMenu.getByText('Users', { exact: true }).first().click()
    await mobileMenu.getByText('All Users', { exact: true }).click()
    await expect(page).toHaveURL(/\/users$/)
    await expect(mobileMenu).toBeHidden()
  })

  test('supports users CRUD and delete confirmation', async ({ page }) => {
    await page.goto('/users')
    await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible()

    await page.getByRole('button', { name: 'New User' }).click()
    await page.getByLabel(/Full Name/i).fill('Playwright Tester')
    await page.getByLabel(/Email Address/i).fill('pw@example.com')
    await page.getByRole('button', { name: 'Create User' }).click()

    await expect(page).toHaveURL(/\/users$/)
    const createdUser = page.getByRole('row').filter({ hasText: 'Playwright Tester' })
    await expect(createdUser).toBeVisible()
    await createdUser.getByRole('button', { name: 'Actions for Playwright Tester' }).click()
    await page.getByRole('menuitem', { name: 'Delete' }).click()
    const dialog = page.getByRole('alertdialog', { name: 'Delete user(s)' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(dialog).toBeHidden()
    await expect(createdUser).toHaveCount(0)
  })

  test('sorts from the toolbar and restores the original order', async ({ page }) => {
    await page.goto('/users')
    const rows = page
      .getByRole('row')
      .filter({ has: page.getByRole('button', { name: /^Actions for / }) })
    await expect(rows.first()).toBeVisible()
    const original = await rows.allTextContents()
    const header = page.getByRole('columnheader', { name: 'User', exact: true })
    await page.getByRole('button', { name: 'Sort rows' }).click()
    const user = page.getByRole('radio', { name: 'User', exact: true })
    await user.click()
    await expect(header).toHaveAttribute('aria-sort', 'ascending')
    const first = await rows.first().textContent()
    await page.getByRole('button', { name: 'Descending' }).click()
    await expect(header).toHaveAttribute('aria-sort', 'descending')
    await expect(rows.first()).not.toHaveText(first!)
    await page.getByRole('button', { name: 'Clear sort' }).click()
    await expect(user).not.toBeChecked()
    await expect(header).toHaveAttribute('aria-sort', 'none')
    await expect(rows).toHaveText(original)
  })

  test('opens the command palette with slash and leaves typed slashes alone', async ({ page }) => {
    await page.goto('/orders')
    await page.getByRole('button', { name: 'Toggle search' }).click()
    const search = page.getByLabel('Search table')
    await search.press('/')
    await expect(search).toHaveValue('/')
    await search.press('Escape')
    await page.keyboard.press('/')
    const commands = page.getByRole('combobox', { name: 'Search commands' })
    await expect(commands).toBeFocused()
    await commands.press('/')
    await expect(commands).toHaveValue('/')
    await commands.press('Escape')
    await expect(commands).toBeHidden()
  })

  test('supports server-mode orders table and order details page', async ({ page }) => {
    await page.goto('/orders')
    await expect(page.getByRole('heading', { name: 'Orders' })).toBeVisible()
    await expect(page.getByLabel('Rows per page')).toHaveText('10 / page')
    await page.getByRole('button', { name: 'Toggle search' }).click()
    await expect(page.getByLabel('Search table')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Toggle search' })).toBeFocused()

    const row = page
      .getByRole('row')
      .filter({ has: page.getByRole('button', { name: /^Actions for / }) })
      .first()
    const orderNumber = (await row.getByRole('cell').first().innerText()).trim()
    expect(orderNumber).toBeTruthy()
    await row.getByRole('button', { name: 'Actions for ' + orderNumber }).click()
    await page.getByRole('menuitem', { name: 'Inspect' }).click()
    await expect(page).toHaveURL(/\/orders\/[^/]+$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Order ' + orderNumber)
  })

  test('opens and dismisses the offcanvas drawer', async ({ page }) => {
    await page.goto('/ui/offcanvas')
    await page.getByRole('button', { name: /Open right/i }).click()
    const drawer = page.getByRole('dialog', { name: 'Offcanvas Panel' })
    await expect(drawer).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(drawer).toBeHidden()
  })

  test('passes automated axe-core scan on dashboard', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })

  test('collapsed links keep accessible names and only one current page', async ({ page }) => {
    await page.goto('/users/new')
    const nav = page.getByRole('navigation', { name: 'Primary', exact: true })
    await expect(nav.locator('[aria-current="page"]')).toHaveCount(1)
    await page.getByRole('button', { name: 'Collapse navigation' }).click()
    await expect(page.getByRole('button', { name: 'Expand navigation' })).toBeVisible()
    await expect(nav.getByRole('link', { name: '', exact: true })).toHaveCount(0)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  })

  test('collapsed sidebar keeps links and groups square and centered when scrolling', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 540 })
    await page.goto('/')
    await page.getByRole('button', { name: 'Collapse navigation' }).click()
    const sidebar = page.getByRole('complementary', { name: 'Primary navigation' })
    const nav = sidebar.getByRole('navigation', { name: 'Primary', exact: true })
    await expect(sidebar).toHaveCSS('width', '64px')
    const link = nav.getByRole('link', { name: 'Dashboard' })
    const group = nav.getByRole('button', { name: 'Layouts', exact: true })
    const rail = (await sidebar.boundingBox())!
    for (const item of [link, group]) {
      await expect(item).toBeVisible()
      const box = (await item.boundingBox())!
      const icon = (await item.locator('svg').boundingBox())!
      expect(box.width).toBe(36)
      expect(box.height).toBe(36)
      expect(Math.abs(icon.x + icon.width / 2 - (rail.x + rail.width / 2))).toBeLessThanOrEqual(1)
    }
    const last = nav.locator('li').last()
    await expect(last).not.toBeInViewport()
    await last.locator('a, button').focus()
    await expect(last).toBeInViewport()
    await page.getByRole('button', { name: 'Expand navigation' }).click()
    await expect(sidebar).toHaveCSS('width', '260px')
  })

  test('stats range supports keyboard selection', async ({ page }) => {
    await page.goto('/datatables')
    await page.getByText('More actions', { exact: true }).hover()
    await page.getByText('Show Stats', { exact: true }).click()
    const group = page.getByRole('radiogroup', { name: 'Stats time range' })
    const choices = group.getByRole('radio')
    await choices.first().click()
    await page.keyboard.press('ArrowRight')
    await expect(choices.nth(1)).toBeFocused()
    await expect(choices.nth(1)).toBeChecked()
    await page.keyboard.press('ArrowLeft')
    await expect(choices.first()).toBeChecked()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  })

  for (const path of [
    '/components',
    '/extended-ui/ratings',
    '/orders',
    '/ui/buttons',
    '/ui/badges',
    '/ui/accordion',
    '/users/new',
    '/login',
    '/settings',
    '/orders/create',
    '/coupons/create',
    '/orders/ord-1001',
    '/users',
    '/charts',
    '/ui/progress',
    '/products',
    '/ui/modals',
  ]) {
    test(`passes axe-core on ${path}`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
      if (path === '/orders' || path === '/users')
        await expect(page.getByLabel('Rows per page')).toContainText('10 / page')
      if (path === '/ui/buttons')
        await expect(page.getByRole('button', { name: 'Loading', exact: true })).toBeDisabled()
      if (path === '/extended-ui/ratings')
        await expect(page.getByRole('radio', { name: /^\d of 5$/ })).toHaveCount(10)
      const report = await new AxeBuilder({ page }).analyze()
      expect(
        report.violations.map(({ id, nodes }) => ({
          id,
          nodes: nodes.map((n) => [n.target, n.failureSummary]),
        })),
      ).toEqual([])
    })
  }
})
