import { defineVisualCheck } from '@visual-check/storybook';

// To set options for every story, spread visualCheck into the parameters in your preview file:
//   import { visualCheck } from './visual-check'
//   parameters: { ...visualCheck({}) },
export const visualCheck = defineVisualCheck({
  modes: {
    // The themes addon's `theme` global: the default capture is the light theme.
    dark: { globals: { theme: 'dark' } },
    'hc-light': { globals: { theme: 'hc-light' } },
    'hc-dark': { globals: { theme: 'hc-dark' } },
  },
});
