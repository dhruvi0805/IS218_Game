import { defineConfig } from '@playwright/test'

const docsBase = '/IS218_Game/'
const site = 'http://127.0.0.1:4173' + docsBase

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: Boolean(process.env.CI),
  timeout: 60_000,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: site,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: [
    {
      command: 'npm run docs:preview -- --host 127.0.0.1 --port 4173 --strictPort',
      env: { DOCS_BASE: docsBase },
      url: site,
    },
    {
      command: 'python -m tests.e2e.serve_flask',
      url: 'http://127.0.0.1:4174/play/sign-in',
    },
  ],
})
