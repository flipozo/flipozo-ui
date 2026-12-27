import { expect, test } from '@playwright/test'

test.describe('Workflow builder', () => {
  test.use({ viewport: { width: 1680, height: 1100 } })
  test.beforeEach(async ({ page }) => {
    await page.goto('/flows')
    await expect(page.locator('[data-node-id=n-cond]')).toBeVisible()
  })
  test('zooms around the cursor, pans, navigates the minimap and fits a large graph', async ({
    page,
  }) => {
    const canvas = page.getByLabel('Flow canvas', { exact: true })
    const node = page.locator('[data-node-id=n-cond]')
    const box = (await node.boundingBox())!
    const point = { x: box.x + 50, y: box.y + 30 }
    await page.mouse.move(point.x, point.y)
    await page.mouse.wheel(0, -100)
    await expect(page.getByRole('button', { name: 'Reset zoom to 100%' })).toHaveText('110%')
    const after = (await node.boundingBox())!
    expect(after.x + 55).toBeCloseTo(point.x, 1)
    expect(after.y + 33).toBeCloseTo(point.y, 1)
    const viewport = (await canvas.boundingBox())!
    await page.mouse.move(viewport.x + 20, viewport.y + 50)
    await page.mouse.down()
    await page.mouse.move(viewport.x + 80, viewport.y + 100)
    await page.mouse.up()
    expect((await node.boundingBox())!.x - after.x).toBeCloseTo(60, 1)
    await page.getByLabel('Flow minimap').click({ position: { x: 12, y: 15 } })
    expect((await node.boundingBox())!.x).not.toBeCloseTo(after.x + 60)
    await page.getByRole('button', { name: 'Load 60-Node Graph' }).click()
    await expect(canvas.locator('[data-node-id]')).not.toHaveCount(60)
    await page.getByLabel('Fit view', { exact: true }).click()
    await expect(canvas.locator('[data-node-id]')).toHaveCount(60)
    await page.getByRole('button', { name: 'Auto Layout' }).click()
    await expect(canvas.locator('[data-node-id]')).toHaveCount(60)
  })
  test('cancels a drag and connects just the chosen branch using the same rules as the inspector', async ({
    page,
  }) => {
    const card = page.locator('[data-node-id=n-cond]')
    const handle = card.locator('[data-flow-drag-handle]')
    const original = (await card.boundingBox())!
    await handle.hover()
    await page.mouse.down()
    await page.mouse.move(original.x + 220, original.y + 60)
    expect((await card.boundingBox())!.x).not.toBeCloseTo(original.x)
    await page.keyboard.press('Escape')
    await page.mouse.up()
    expect((await card.boundingBox())!.x).toBeCloseTo(original.x)
    const port = card.getByLabel('Connect Yes branch')
    await port.hover()
    await page.mouse.down()
    await expect(page.locator('[data-flow-draft]')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-flow-draft]')).toHaveCount(0)
    await page.mouse.up()
    await card.click()
    const yes = page.getByRole('combobox', { name: 'If Yes (True)' })
    const no = page.getByRole('combobox', { name: 'If No (False)' })
    await expect(yes).toContainText('Send Resource DM')
    await expect(no).toContainText('Ask to Follow First')
    await port.hover()
    await page.mouse.down()
    const target = (await page.locator('[data-node-id=n-dm-no]').boundingBox())!
    await page.mouse.move(target.x + 25, target.y + 15, { steps: 5 })
    await page.mouse.up()
    await expect(yes).toContainText('Ask to Follow First')
    await expect(no).toContainText('Ask to Follow First')
    await yes.click()
    await expect(page.getByRole('option', { name: 'Reel Comment Trigger' })).toHaveCount(0)
    await page.getByRole('option', { name: 'Send Resource DM' }).click()
    await expect(no).toContainText('Ask to Follow First')
    await page.getByRole('button', { name: 'Delete selected node' }).click()
    await expect(page.getByRole('button', { name: 'Remove connection' })).toHaveCount(0)
    await expect(card).toHaveCount(0)
  })
})
