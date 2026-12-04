import { defineConfig } from '@visual-check/cli'

export default defineConfig({
  storybooks: {
    'ui-storybook': { configDir: 'apps/ui-storybook/.storybook', baselines: 'apps/ui-storybook/.visual-check/baselines', url: 'http://127.0.0.1:4400' },
  },
})
