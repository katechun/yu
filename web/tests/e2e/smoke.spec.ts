import { test, expect } from '@playwright/test'

test('open home and navigate', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('欢迎')).toBeVisible()
  await page.getByRole('link', { name: '航程' }).click()
  await expect(page.getByText('航程')).toBeVisible()
})
