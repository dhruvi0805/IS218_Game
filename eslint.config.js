import globals from 'globals'
import vue from 'eslint-plugin-vue'

export default [
  { ignores: ['docs/.vitepress/cache/**', 'docs/.vitepress/dist/**', 'playwright-report/**', 'test-results/**'] },
  ...vue.configs['flat/essential'],
  {
    files: ['docs/**/*.{js,mjs,vue}', 'tests/e2e/**/*.js', '*.config.js'],
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { args: 'none' }],
    },
  },
  {
    files: ['docs/public/**/*.js', 'docs/**/*.vue'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['docs/.vitepress/**/*.mjs', 'tests/e2e/**/*.js', '*.config.js'],
    languageOptions: { globals: globals.node },
  },
]
