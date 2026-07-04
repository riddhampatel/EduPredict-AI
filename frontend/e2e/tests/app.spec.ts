import { test, expect } from '@playwright/test'

test('home page shows dashboard header', async ({ page, baseURL }) => {
  await page.goto(baseURL || '/')
  await expect(page.getByRole('heading', { name: /EduPredict AI Dashboard/i })).toBeVisible()
})
