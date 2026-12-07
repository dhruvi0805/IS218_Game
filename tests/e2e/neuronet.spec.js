import AxeBuilder from '@axe-core/playwright'
import { expect, test as base } from '@playwright/test'

const flask = 'http://127.0.0.1:4174'
const notebookPages = ['concepts', 'game', 'architecture', 'research-method', 'review-process']
const password = 'browser-test-password'

const test = base.extend({
  page: async ({ page }, use) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await use(page)
    expect(errors, 'Uncaught browser errors').toEqual([])
  },
})

async function scan(page, state) {
  const { violations } = await new AxeBuilder({ page }).withTags([
    'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa',
  ]).analyze()
  const issues = violations.map(({ id, impact, nodes }) => ({
    id, impact, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
  }))
  await test.info().attach(state, { body: JSON.stringify(issues, null, 2), contentType: 'application/json' })
  expect.soft(issues.filter(({ impact }) => ['serious', 'critical'].includes(impact)), state).toEqual([])
}

async function fitsViewport(page) {
  const width = page.locator('html')
  await expect.poll(
    () => width.evaluate(root => root.scrollWidth - root.clientWidth),
    { message: 'Horizontal page overflow' },
  ).toBe(0)
}

test('research navigation, notebook pages, and image assets', async ({ page, request }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Research question' })).toBeVisible()
  await fitsViewport(page)
  await scan(page, 'Research homepage')
  const origin = new URL(page.url()).origin
  const links = new Set()
  async function collectLinks() {
    for (const href of await page.locator('a[href]').evaluateAll(anchors => anchors.map(anchor => anchor.href))) {
      const url = new URL(href)
      if (url.origin === origin) {
        expect(url.pathname).toMatch(/^\/IS218_Game\//)
        links.add(url.origin + url.pathname + url.search)
      }
    }
  }

  await collectLinks()
  await page.getByRole('link', { name: 'Read the project plan' }).click()
  await expect(page).toHaveURL(/\/plan(?:\.html)?$/)
  if (page.viewportSize().width < 960) {
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
  }
  await page.getByRole('link', { name: 'Concept comparison', exact: true }).click()
  await expect(page).toHaveURL(/\/concepts(?:\.html)?$/)

  for (const path of notebookPages) {
    expect((await page.goto(path + '.html')).ok()).toBeTruthy()
    await expect(page.locator('main h1')).toBeVisible()
    await fitsViewport(page)
    for (const src of await page.locator('main img').evaluateAll(images => images.map(image => image.src))) {
      expect((await request.get(src)).ok(), src).toBeTruthy()
    }
    await scan(page, path)
    await collectLinks()
  }
  await Promise.all([...links].map(async href => {
    expect((await request.get(href)).ok(), href).toBeTruthy()
  }))
})

test('static game instructions, keyboard play, scoring, XP, and retry', async ({ page, request }) => {
  expect((await request.get('play/brain.obj')).ok()).toBeTruthy()
  await page.goto('play/')
  await page.locator('#welcome').evaluate(async element => {
    await Promise.all(element.getAnimations().map(animation => animation.finished))
  })
  await scan(page, 'Static game entry')
  await page.getByLabel('Username').fill('Browser Player')
  await page.getByLabel('Password', { exact: true }).fill('NeuroNet')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('heading', { name: 'Brain Skills Map' })).toBeVisible()
  await expect(page.getByRole('status')).toHaveText(/rotate|Memory/)
  await scan(page, 'Brain map tutorial')
  await fitsViewport(page)
  await page.getByRole('button', { name: 'Skip tutorial' }).click()
  await page.getByRole('button', { name: /Parietal lobe/ }).click()
  await page.getByRole('link', { name: 'Pattern Recognition' }).click()

  await expect(page.getByText('Enter the next number in the sequence.')).toBeVisible()
  const answer = page.getByRole('spinbutton', { name: 'Next number' })
  await expect(answer).toBeFocused()
  await answer.press('Enter')
  await expect(page.locator('#step')).toHaveText('Question 1 of 5')
  await scan(page, 'Active pattern recognition')
  await fitsViewport(page)

  for (const [index, value] of [32, 0, 25, 10, 8].entries()) {
    await expect(page.locator('#step')).toHaveText('Question ' + (index + 1) + ' of 5')
    await answer.fill(String(value))
    await answer.press('Enter')
    if (value !== 0) {
      const feedback = page.getByRole('status')
      await expect(feedback).toContainText('Correct.')
      await expect(feedback).toBeFocused()
      await expect(page.getByRole('progressbar')).toHaveJSProperty('value', index + 1)
      await feedback.press('Enter')
    }
  }

  await expect(page.getByRole('heading', { name: 'Results' })).toBeFocused()
  await expect(page.locator('#result-score')).toHaveText('80%')
  await expect(page.locator('#result-xp')).toHaveText('+4 XP')
  await page.getByText('Review answers', { exact: true }).click()
  await expect(page.getByText('Question 2: 0. Answer: 19.')).toBeVisible()
  await scan(page, 'Pattern recognition results')
  await page.getByRole('link', { name: 'Retry' }).click()
  await expect(page.locator('#step')).toHaveText('Question 1 of 5')
  await expect(page.getByRole('progressbar')).toHaveJSProperty('value', 0)
  await page.getByRole('link', { name: 'Return to brain' }).click()
  await expect(page.locator('#total-xp')).toHaveText('4')
})

async function register(page, username) {
  await page.getByRole('link', { name: 'Create an account' }).click()
  await page.getByLabel('Display name').fill(username)
  await page.getByLabel('Username').fill(username)
  await page.getByLabel(/^Password/).fill(password)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: 'Training' })).toBeVisible()
}

test('Flask registration, login, logout, scoring, and history isolation', async ({ page, browser }, info) => {
  const username = 'qa-' + info.project.name
  await page.goto(flask + '/play/history')
  await expect(page).toHaveURL(/\/play\/sign-in$/)
  await scan(page, 'Flask sign in')
  await page.getByRole('link', { name: 'Create an account' }).click()
  await scan(page, 'Flask registration')
  await page.getByRole('link', { name: 'Sign in' }).click()
  await register(page, username)
  await scan(page, 'Flask training')
  await page.getByRole('link', { name: 'Start challenge' }).click()
  await scan(page, 'Flask challenge')
  await fitsViewport(page)
  for (const [index, value] of [32, 0, 25, 10, 8].entries()) {
    await page.getByRole('spinbutton').nth(index).fill(String(value))
  }
  await page.getByRole('button', { name: 'Save result' }).click()
  await expect(page.locator('.score')).toHaveText('4 / 5')
  await expect(page.getByText('Your answer was 0.', { exact: false })).toBeVisible()
  await scan(page, 'Flask results')
  const result = page.url()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await page.goto(result)
  await expect(page).toHaveURL(/\/play\/sign-in$/)
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password').fill('wrong-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('alert')).toContainText('Username or password is incorrect')
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('link', { name: 'History' }).click()
  await expect(page.getByRole('link', { name: 'Pattern Recognition' })).toHaveAttribute('href', new URL(result).pathname)
  await scan(page, 'Flask history')

  const other = await browser.newPage()
  try {
    await other.goto(flask + '/play/sign-in')
    await register(other, username + '-other')
    expect((await other.goto(result)).status()).toBe(404)
    await other.goto(flask + '/play/history')
    await expect(other.getByText('No attempts yet.')).toBeVisible()
  } finally {
    await other.close()
  }
})
