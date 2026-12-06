import {defineConfig} from '@visual-check/cli'

/**
 * The browser image. Until visual-check's browser image is published (visual-check#95), a run loads one built from the
 * packed commit, and scripts/setup-app.sh names it here.
 */
const image = process.env.TEST_APPS_IMAGE

export default defineConfig({
  clock: '2026-01-15T10:00:00Z',
  storybooks: {
    react: {dir: 'packages/react', url: 'http://127.0.0.1:6006'},
  },
  ...(image ? {image} : {}),
})
