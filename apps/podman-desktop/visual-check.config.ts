import { defineConfig } from '@visual-check/cli';

/**
 * The browser image. Until visual-check's browser image is published (visual-check#95), a run loads one built from the
 * packed commit, and scripts/setup-app.sh names it here.
 */
const image = process.env.TEST_APPS_IMAGE;

export default defineConfig({
  storybooks: {
    storybook: { dir: 'storybook', url: 'http://127.0.0.1:6006' },
  },
  affected: {
    // storybook:css generates the gitignored themes.css that preview imports from these.
    selectAll: [
      'packages/main/src/plugin/color-registry.ts',
      'tailwind-color-palette.json',
      'scripts/generate-stylesheet.ts',
    ],
  },
  ...(image ? { image } : {}),
});
