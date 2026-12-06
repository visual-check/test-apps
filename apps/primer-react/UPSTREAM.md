# Upstream

[primer/react](https://github.com/primer/react) at
[`d30788340f93878bb945ecd312e5537d681362b7`](https://github.com/primer/react/tree/d30788340f93878bb945ecd312e5537d681362b7)
("Change ADR status to 'Accepted' with adoption plan (#8941)"), MIT (see `LICENSE`).

The setup comes from visual-check's field trial of primer/react
([visual-check#229](https://github.com/visual-check/visual-check/issues/229)), on the fork's
[`visual-check-trial`](https://github.com/visual-check/primer-react/tree/visual-check-trial) branch.

## Left out

- `.github/`: upstream's CI never runs from a subfolder.
- `.playwright/snapshots/`: upstream's own Playwright screenshots, about 121 MB, which nothing here runs.

Nothing else is left out.

## Storybook

One Storybook, `react`, in `packages/react` of an npm 11 workspace run by Turbo. It's Storybook 11.0.0-beta.5 on
`@storybook/react-vite`, with `@storybook/addon-a11y`, CSS modules and the React Compiler: 1,207 stories in 250 files.
`test-app.json` builds it with `npx turbo run build:storybook --filter=@primer/react --env-mode=loose`, so that Turbo
hands `scripts/setup-app.sh`'s telemetry settings to Storybook, and serves `packages/react/storybook-static` on port
6006. The visual-check packages go into the workspace root, where the Storybook resolves them from.

visual-check has no addon for Storybook 11, so this app runs without it, as `init` set it up in the trial.

## Added for visual-check

- `visual-check.config.ts`: the config at the workspace root, with the `react` Storybook in `packages/react` on port
  6006, and a `clock`, which the trial set.
- `packages/react/.storybook/visual-check.ts`: the modes file `visual-check init` writes.
- `.visual-check/.gitignore` and `packages/react/.visual-check/.gitignore`: keep the baselines and nothing else
  visual-check writes.
- `test-app.json`: the build command, the Storybook's port and static build, and no addon, for `scripts/setup-app.sh`.

Node 26.4.0 (`.nvmrc`) and npm 11.16.0 (`packageManager`) are upstream's. The visual-check packages are installed
only at run time and are never committed. Upstream's `.npmrc` sets `min-release-age=7`, so `scripts/setup-app.sh`
installs them with `--min-release-age=0`, as visual-check's getting-started page says for npm.

## No workarounds in `preview.jsx`

The trial's `preview.jsx` worked around three visual-check bugs, all fixed since. This copy leaves `preview.jsx` as
upstream has it, so it guards the fixes:

- [visual-check#263](https://github.com/visual-check/visual-check/issues/263): Primer's Spinner syncs its rotation
  with a negative `animation-delay`. 22 Spinner and loading-state stories broke as `unstable`.
- [visual-check#264](https://github.com/visual-check/visual-check/issues/264): Storybook 11.0.0-beta.4 and later
  ignore the `StorybookTestRunner` user agent, so captures left Storybook's test path.
- [visual-check#266](https://github.com/visual-check/visual-check/issues/266): addon-a11y's axe scan ran before every
  capture, and three performance stories of 5,600 to 14,000 DOM nodes timed out.

## Local changes

- Masks for content that changes on its own: a seconds counter
  (`components-actionlist-features--child-with-side-effects`), a count-down `relative-time`
  (`components-relativetime-features--count-down-timer`), and tiny remote avatars that didn't render the same way twice
  (`components-avatar-features--size` and `components-avatar-features--size-responsive`, a host mask on
  `avatars.githubusercontent.com`).
- `wait` hooks for stories that show their content after a delay (`components-spinner-features--with-delay`,
  `components-skeleton-skeletonbox-features--with-delay`, `components-spinner-examples--synchronized-spinners`), and for
  `components-pagelayout-performance-tests--keyboard-aria-test`, which fills its values from a 100 ms interval.
- Four AnchoredOverlay stories overflow the viewport on purpose and set `allowOverflow: true`
  (`components-anchoredoverlay-features--centered-on-page`, `components-anchoredoverlay-features--anchor-position-grid`,
  `components-anchoredoverlay-dev--anchor-position-grid-fallback-disabled`,
  `components-anchoredoverlay-dev--anchor-position-grid-fallback-opposite-side`).
- `components-textinput-features--with-loading-indicator` logs a missing `FormControl.Label` and sets
  `expectedPageErrors`.
- 5 stories are disabled for visual-check (see below).

## Disabled stories

| Story ID | File | Reason |
|---|---|---|
| `components-autocomplete--playground` | `packages/react/src/Autocomplete/Autocomplete.stories.tsx` | its play function throws under visual-check, not investigated |
| `components-underlinenav-interactions--keyboard-navigation` | `packages/react/src/UnderlineNav/UnderlineNav.interactions.stories.tsx` | its play function throws, in a plain browser too |
| `components-underlinenav-interactions--select-a-menu-item` | `packages/react/src/UnderlineNav/UnderlineNav.interactions.stories.tsx` | its play function throws, in a plain browser too |
| `components-treeview-features--contain-intrinsic-size` | `packages/react/src/TreeView/TreeView.features.stories.tsx` | 320,363 px tall |
| `components-dialog-features--side-sheet` | `packages/react/src/Dialog/Dialog.features.stories.tsx` | doesn't render the same way twice: its Close tooltip opens while the sheet slides in, and lands about 1 px apart between loads |
