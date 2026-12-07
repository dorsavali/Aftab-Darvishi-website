import { expect, test } from '@playwright/test'

test('opens the Aftab Darvishi homepage', async ({ page }) => {
  await page.goto('http://localhost:3000')

  await expect(page).toHaveTitle('Aftab Darvishi')
  await expect(page.getByRole('heading', { level: 1, name: 'Aftab Darvishi' })).toBeVisible()
})

test('loads the Payload-backed works page', async ({ page }) => {
  await page.goto('http://localhost:3000/works')

  await expect(page.locator('[data-works-page]')).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Filter works by category' })).toBeVisible()
  await expect(
    page
      .getByRole('list', { name: 'Works' })
      .or(page.getByText('No works have been published yet.')),
  ).toBeVisible()

  const worksList = page.getByRole('list', { name: 'Works' })
  if (await worksList.count()) {
    const firstWork = worksList.getByRole('button').first()
    await firstWork.click()
    await expect(page.getByRole('complementary', { name: 'Selected work' })).toBeVisible()
    await firstWork.click()
    await expect(page.getByRole('complementary', { name: 'Selected work' })).toHaveCount(0)
  }
})

test('opens a selected work above the list on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 874 })
  await page.goto('http://localhost:3000/works')

  const worksList = page.getByRole('list', { name: 'Works' })
  if (await worksList.count()) {
    await worksList.getByRole('button').first().click()

    const panel = page.getByRole('complementary', { name: 'Selected work' })
    const filters = page.getByRole('navigation', { name: 'Filter works by category' })
    await expect(panel).toBeVisible()
    await expect(filters).toBeVisible()

    const panelBox = await panel.boundingBox()
    const filtersBox = await filters.boundingBox()
    expect(panelBox).not.toBeNull()
    expect(filtersBox).not.toBeNull()
    expect(panelBox!.y + panelBox!.height).toBeLessThanOrEqual(filtersBox!.y + 1)
  }
})
