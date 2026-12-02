import { expect, test } from '@playwright/test'

test('opens the Aftab Darvishi homepage', async ({ page }) => {
  await page.goto('http://localhost:3000')

  await expect(page).toHaveTitle('Aftab Darvishi')
  await expect(page.getByRole('heading', { level: 1, name: 'Aftab Darvishi' })).toBeVisible()
})
