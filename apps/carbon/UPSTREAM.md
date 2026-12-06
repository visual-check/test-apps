# Upstream

[carbon-design-system/carbon](https://github.com/carbon-design-system/carbon) at
[`a8bedf3ce5859f63fc47749bb3ced0b72e6d9065`](https://github.com/carbon-design-system/carbon/tree/a8bedf3ce5859f63fc47749bb3ced0b72e6d9065)
("fix(CodeSnippet): keep the multiline scrollbar out of the overflow fade (#23756)"), Apache-2.0 (see `LICENSE`).

The setup comes from visual-check's field trial of carbon
([visual-check#230](https://github.com/visual-check/visual-check/issues/230)), on the fork's
[`visual-check-trial`](https://github.com/visual-check/carbon/tree/visual-check-trial) branch.

## Left out

- `.github/`: upstream's CI never runs from a subfolder.

Nothing else is left out.

## Storybooks

Two Storybooks in a Yarn 4.10.3 monorepo of 37 packages, both Storybook 10.6 on Vite, with IBM's
`storybook-addon-accessibility-checker` (a fork of addon-a11y):

- `react` in `packages/react`, on `@storybook/react-vite`, served on port 3011.
- `web-components` in `packages/web-components`, on `@storybook/web-components-vite`: Lit custom elements that render
  into shadow roots, served on port 6011.

The run is sharded across both. `test-app.json` builds them with `yarn build`, which builds every package the
Storybooks import, then each Storybook's `storybook:build`. The visual-check packages go into the workspace root, where
both Storybooks resolve them from.

## Added for visual-check

- `visual-check.config.ts`: the config at the workspace root, with both Storybooks on their upstream ports.
- `packages/react/.storybook/visual-check.ts` and `packages/web-components/.storybook/visual-check.ts`: the modes files
  `visual-check init` writes.
- `@visual-check/storybook-addon` in both Storybooks' `main.ts`.
- `.visual-check/.gitignore`, `packages/react/.visual-check/.gitignore` and
  `packages/web-components/.visual-check/.gitignore`: keep the baselines and nothing else visual-check writes.
- `test-app.json`: the build command, each Storybook's port and static build, and the addon, for
  `scripts/setup-app.sh`.

Node 24.22.3 (`.nvmrc`) and Yarn 4.10.3 (`packageManager` and `.yarn/releases`) are upstream's. Yarn 4.10.3 is older
than 4.17.1, which [visual-check#275](https://github.com/visual-check/visual-check/issues/275) needed. The visual-check
packages are installed only at run time and are never committed.

carbon's packages start IBM's telemetry (`@ibm/telemetry-js`) from their `postinstall` scripts. It scans the
repository in a background process that grew to 10 GB on a CI runner while the Storybooks built and visual-check ran,
and the runner then killed or stalled the job. `scripts/setup-app.sh` sets `IBM_TELEMETRY_DISABLED=true`, IBM's
documented opt-out, as it turns Storybook's and Turborepo's telemetry off.

## No workarounds for fixed bugs

The trial worked around three visual-check bugs, all fixed since. This copy drops the workarounds, so it guards the
fixes:

- [visual-check#266](https://github.com/visual-check/visual-check/issues/266): the accessibility checker's scan ran
  before every capture. Both trial `preview.js` files set `initialGlobals.a11y.manual` under visual-check; this copy
  leaves them as upstream has them.
- [visual-check#275](https://github.com/visual-check/visual-check/issues/275): the CLI didn't install on Yarn before
  4.17.1. The trial added a `fallow-type-aware` resolution to the root `package.json`; this copy doesn't.
- [visual-check#277](https://github.com/visual-check/visual-check/issues/277): a cross-origin frame that was still
  loading wasn't found as remote content. The trial masked `preview-card--with-video`'s and
  `preview-preview-card--with-video`'s YouTube frames with an `iframe, video` selector; this copy masks the frames by
  host, `www.youtube.com`, and only the `<video>` by selector.

## Local changes

- `wait` hooks for stories that move focus or open a tooltip on a timer
  ([visual-check#285](https://github.com/visual-check/visual-check/issues/285)): `components-onboarding-coachmark--tooltip`
  and `components-onboarding-coachmark--floating` in both Storybooks, `components-pagination--tooltip-hover` (React),
  and `components-tearsheet--default` (web components), whose hook settles two racing focus moves.
- Stories that overflow the viewport on purpose set `allowOverflow: true`: `components-onboarding-coachmark--tooltip`
  (React), the `experimental-auto-align` stories of MenuButton, MultiSelect, Popover, Toggletip and Tooltip (React) and
  of MenuButton and Toggletip (web components), `components-popover--tab-tip-experimental-auto-align`, and
  `components-overflowmenu-feature-flag--auto-align` in both.
- `components-pageheader--custom-render-with-callbacks` (web components) logs `ResizeObserver loop completed` and sets
  `expectedPageErrors`.
- The `with-video` Card stories in both Storybooks mask their YouTube frames by host, `www.youtube.com`, and their
  `<video>` by selector: it plays a youtube.com page URL, which never loads, and remote `<video src>` isn't remote
  content, so a host mask doesn't cover it. Its controls show a loading spinner that changes between captures.
- 1 story is disabled for visual-check (see below).

## Disabled stories

| Story ID | File | Reason |
|---|---|---|
| `components-pageheader--tab-bar-with-tabs-and-tags` | `packages/web-components/src/components/page-header/page-header.stories.ts` | doesn't render the same way twice: everything below its title lands 2 px apart between captures, in every run, even with a `wait` hook until its content stops moving (it also logs a `ResizeObserver` loop) |
