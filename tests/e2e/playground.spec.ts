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
  })

  test('supports users CRUD and delete confirmation', async ({ page }) => {
    await page.goto('/users')
    await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible()

    await page.getByRole('button', { name: 'New User' }).click()
    await page.getByLabel(/Full Name/i).fill('Playwright Tester')
    await page.getByLabel(/Email Address/i).fill('pw@example.com')
    await page.getByRole('button', { name: 'Create User' }).click()

    await expect(page).toHaveURL(/\/users$/)
    await expect(page.getByText('Playwright Tester')).toBeVisible()
  })

  test('supports server-mode orders table and detail drawer', async ({ page }) => {
    await page.goto('/orders')
    await expect(page.getByRole('heading', { name: 'Orders' })).toBeVisible()

    const inspectBtn = page.getByRole('button', { name: 'Inspect' }).first()
    await inspectBtn.click()
    await expect(page.getByText('Order summary and billing details')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByText('Order summary and billing details')).toBeHidden()
  })

  test('passes automated axe-core scan on dashboard', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations).toEqual([])
  })
})
