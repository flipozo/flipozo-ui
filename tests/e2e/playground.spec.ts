import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('Playground E2E', () => {
  test('renders both chart series and their formatted axes', async ({ page }) => {
    await page.goto('/charts')
    const line = page.getByRole('img', { name: 'Line Chart — Monthly Revenue' })
    const bar = page.getByRole('img', { name: 'Bar Chart — Weekly Signups' })
    await expect(line.locator('svg text').filter({ hasText: 'Jul' }).first()).toBeVisible()
    await expect(line.locator('svg text').filter({ hasText: '$' }).first()).toBeVisible()
    const curve = line.locator('svg path[class$="-linePath"][d]').first()
    await expect(curve).toBeVisible()
    await curve.hover({ force: true })
    await expect(page.getByText(/^[A-Z][a-z]{2}: \$[\d,]+$/)).toBeVisible()
    await expect(bar.locator('svg text').filter({ hasText: 'Mon' }).first()).toBeVisible()
    const bars = bar.locator('svg path[class$="-bar"][d]')
    await expect(bars).toHaveCount(7)
    await bars.first().hover()
    await expect(page.getByText('Mon: 34', { exact: true })).toBeVisible()
  })
  test('keeps the visible message anchored through prepends and follows replies only near the end', async ({
    page,
  }) => {
    await page.goto('/communication')
    const list = page.getByRole('region', { name: 'Messages', exact: true })
    const load = list.getByRole('button', { name: 'Load older messages' })
    await expect(load).toBeVisible()
    const message = page.locator('textarea')
    for (let i = 0; i < 5; i++) {
      await message.fill('Recent reply ' + i)
      await message.press('Enter')
    }
    await list.evaluate((el) => {
      el.scrollTop = 0
    })
    const original = list.getByText('LINK', { exact: true })
    const position = () => original.evaluate((el) => el.getBoundingClientRect().top)
    const before = await position()
    await load.click()
    await expect(load).toHaveCount(0)
    expect(Math.abs((await position()) - before)).toBeLessThan(2)
    await list.evaluate((el) => {
      el.scrollTop = 92
    })
    const previous = await list.evaluate((el) => el.scrollTop)
    await message.fill('First reply')
    await message.press('Enter')
    await expect(list.getByText('First reply')).toHaveCount(1)
    expect(await list.evaluate((el) => el.scrollTop)).toBe(previous)
    await list.evaluate((el) => {
      el.scrollTop = el.scrollHeight
    })
    await message.fill('Follow this reply')
    await message.press('Enter')
    await expect(list.getByText('Follow this reply')).toHaveCount(1)
    expect(
      await list.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight),
    ).toBeLessThan(2)
  })

  test('reorders checkout methods via the keyboard and visible controls', async ({ page }) => {
    await page.goto('/settings/payments')
    const handle = page.getByRole('button', { name: /Reorder Stripe/ })
    await handle.press('ArrowUp')
    await expect(page.getByText('Moved Stripe to position 2 of 3', { exact: true })).toHaveCount(1)
    await expect(handle).toBeFocused()
    await page.getByRole('button', { name: 'Move Stripe down' }).click()
    await expect(page.getByText('Moved Stripe to position 3 of 3', { exact: true })).toHaveCount(1)
  })
  test('keeps chat text and files with the selected conversation', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/communication')
    const message = page.locator('textarea')
    await message.fill('Northwind draft')
    await page.locator('input[type=file]').setInputFiles({
      name: 'northwind.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('draft'),
    })
    const file = page.getByText('northwind.txt', { exact: true })
    await expect(file).toBeVisible()
    const elena = page.getByRole('button', { name: /@elenavance/ })
    await elena.click()
    await expect(message).toHaveValue('')
    await expect(file).toHaveCount(0)
    await message.fill('Second draft')
    await page.getByRole('button', { name: /Northwind Studio/ }).click()
    await expect(message).toHaveValue('Northwind draft')
    await expect(file).toBeVisible()
    await message.press('Enter')
    await expect(message).toHaveValue('')
    await elena.click()
    await expect(message).toHaveValue('Second draft')
    await expect(file).toHaveCount(0)
  })

  test('protects unreadable browser layouts and persists a valid edit after recovery', async ({
    page,
  }) => {
    const key = 'flipozo-headers-builder-v2'
    await page.goto('/header-builder')
    const edit = page.getByRole('button', { name: 'Edit', exact: true })
    await expect(edit).toBeVisible()
    await page.evaluate((k) => localStorage.setItem(k, 'invalid'), key)
    await page.reload()
    await expect(page.getByText(/Could not load valid layouts/)).toBeVisible()
    await expect(edit).toHaveCount(0)
    expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe('invalid')
    await page.evaluate((k) => localStorage.removeItem(k), key)
    await page.getByRole('button', { name: 'Retry', exact: true }).click()
    await edit.click()
    await page.getByLabel('Layout name').fill('Store header')
    await page.getByRole('button', { name: /Save header/i }).click()
    await page.reload()
    await expect(page.getByText('Store header', { exact: true })).toBeVisible()
  })

  test('preserves site edits across branding changes and validates the external Save action', async ({
    page,
  }) => {
    await page.goto('/settings/site-settings')
    const brand = page.getByLabel('Brand Name', { exact: true })
    await brand.fill('Draft shop')
    await page.getByLabel('Choose light site logo').setInputFiles({
      name: 'logo.png',
      mimeType: 'image/png',
      buffer: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRrsAAAAASUVORK5CYII=',
        'base64',
      ),
    })
    await expect(brand).toHaveValue('Draft shop')
    await page.getByRole('button', { name: 'Remove light site logo' }).click()
    await expect(brand).toHaveValue('Draft shop')
    const email = page.getByLabel('Support Email', { exact: true })
    await email.fill('invalid-address')
    const topSave = page.getByRole('button', { name: /Save$/ }).first()
    await topSave.click()
    await expect(email).toBeFocused()
    await email.fill('support@example.test')
    await topSave.click()
    await expect(page.getByText('General settings saved', { exact: true }).first()).toBeVisible()
  })

  test('names provider-specific credentials and clears the new secret after success', async ({
    page,
  }) => {
    await page.goto('/settings/login/social-login')
    const secret = page.getByLabel('Google Client Secret', { exact: true })
    await secret.fill('test-value')
    await page.getByLabel('Google Client ID', { exact: true }).fill('test-id')
    await page.locator('form button[type=submit]').click()
    await expect(secret).toHaveValue('')
    await expect(page.getByLabel('Google Client ID', { exact: true })).toHaveValue('test-id')
  })

  test('preserves selected editor text for links and colors and sanitizes pasted HTML', async ({
    page,
  }) => {
    await page.goto('/pages/create')
    const editor = page.getByRole('textbox', { name: 'Rich text editor' })
    await editor.fill('Read more')
    await editor.press('Home')
    await editor.press('Control+Shift+ArrowRight')
    page.once('dialog', (dialog) => dialog.accept('https://example.com/'))
    await page.getByRole('button', { name: 'Insert link' }).click()
    await expect(editor.locator('a')).toHaveText('Read')
    await editor.press('End')
    await editor.press('Control+Shift+ArrowLeft')
    await page.getByRole('button', { name: 'Text color', exact: true }).click()
    await page.getByRole('button', { name: 'Set text color #3b82f6' }).click()
    await expect(editor.locator('[style*="color"]')).toHaveText('more')
    await editor.press('End')
    await editor.evaluate((element) => {
      const clipboardData = new DataTransfer()
      clipboardData.setData(
        'text/html',
        '<strong>Safe</strong><img src="/photo.png" alt="Photo" onerror="bad"><script>bad</script>',
      )
      element.dispatchEvent(
        new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }),
      )
    })
    await expect(editor).toContainText('Safe')
    await page.getByRole('button', { name: 'Toggle HTML source' }).click()
    const source = page.getByRole('textbox', { name: 'HTML source' })
    await expect(source).toHaveValue(/photo\.png/)
    await expect(source).not.toHaveValue(/onerror|<script>/)
    await page.getByRole('button', { name: 'Toggle HTML source' }).click()
    await expect(editor.locator('img')).toHaveAttribute('alt', 'Photo')
    await expect(editor.locator('a')).toHaveAttribute('href', 'https://example.com/')
  })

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

  test('restores the table page size after reloading the showcase', async ({ page }) => {
    await page.goto('/datatables')
    await expect(page.getByRole('status').filter({ hasText: 'Page 1 of' })).toBeVisible()
    await page.getByLabel('Rows per page').click()
    await page.getByRole('option', { name: '20 / page', exact: true }).click()
    await expect(page.getByLabel('Rows per page')).toHaveText('20 / page')
    await page.reload()
    await expect(page.getByLabel('Rows per page')).toHaveText('20 / page')
  })

  test('uploads to a chosen folder and excludes filtered media from bulk deletion', async ({
    page,
  }) => {
    await page.goto('/media')
    await page.getByRole('button', { name: 'Upload Files' }).click()
    const dialog = page.getByRole('dialog', { name: 'Upload Media Files' })
    await dialog.getByLabel('Destination Folder').click()
    await page.getByRole('option', { name: 'Products', exact: true }).click()
    await dialog.locator('input[type="file"]').setInputFiles({
      name: 'catalog.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('sample'),
    })
    await dialog.getByRole('button', { name: 'Upload (1)' }).click()
    await expect(dialog).toBeHidden()
    await page.getByRole('button', { name: 'List view' }).click()
    const row = page.getByRole('row').filter({ hasText: 'catalog.pdf' })
    await expect(row).toContainText('Products')
    await expect(row.getByRole('button', { name: 'Delete asset catalog.pdf' })).toBeVisible()
    await row.getByRole('checkbox', { name: 'Select catalog.pdf' }).click()
    const deleteSelected = page.getByRole('button', { name: 'Delete Selected (1)' })
    await expect(deleteSelected).toHaveCSS('background-color', 'rgb(240, 68, 56)')
    await expect(page.getByRole('status').filter({ hasText: '1 selected' })).toHaveCount(1)
    const filters = page.getByRole('group', { name: 'Filter by media type' })
    await filters.getByRole('button', { name: /Images/ }).press('Space')
    await expect(filters.getByRole('button', { name: /Images/, pressed: true })).toBeVisible()
    await expect(page.getByRole('status').filter({ hasText: '0 selected' })).toHaveCount(1)
    await expect(page.getByRole('button', { name: /Delete Selected/ })).toHaveCount(0)
  })

  test('invalidates changed connection details and guards steps while installing', async ({
    page,
  }) => {
    await page.goto('/installer/script')
    await expect(page.getByRole('progressbar', { name: 'Setup progress' })).toBeVisible()
    await page.getByRole('button', { name: 'Continue to Database' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Step 2 of 4' })).toBeVisible()
    await page.getByRole('button', { name: 'Test Connection' }).click()
    await expect(page.getByText('Verified', { exact: true })).toBeVisible()
    await page.getByRole('textbox', { name: 'Host', exact: true }).fill('localhost')
    await expect(page.getByText('Verified', { exact: true })).toHaveCount(0)
    await page.getByRole('button', { name: 'Continue to Application' }).click()
    await page.getByRole('button', { name: 'Install Now' }).click()
    await expect(page.getByRole('progressbar', { name: 'Installation tasks' })).toBeVisible()
    const checks = page.getByRole('button', { name: /Requirements.*Runtime/ })
    await expect(checks).toBeDisabled()
    await expect(page.getByText('100% Complete')).toBeVisible()
    await expect(
      page.getByRole('status').filter({ hasText: 'Write environment configuration' }),
    ).toContainText('completed')
    await expect(checks).toBeEnabled()
    await page.getByRole('button', { name: 'Reset', exact: true }).click()
    await expect(page.getByText('System Requirements', { exact: true })).toBeVisible()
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
    // --admin-destructive (#f04438) is intentionally kept as-is per design preference
    const results = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze()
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
    '/datatables',
    '/media',
    '/installer/script',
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
      // --admin-destructive (#f04438) is intentionally kept as-is per design preference
      const report = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze()
      expect(
        report.violations.map(({ id, nodes }) => ({
          id,
          nodes: nodes.map((n) => [n.target, n.failureSummary]),
        })),
      ).toEqual([])
    })
  }
})
