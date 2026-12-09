# visual-check test apps

## What this is

Real open-source projects that the [visual-check](https://github.com/visual-check/visual-check) packages about to be
published are installed and tested in. The spec is visual-check's
[`docs/prd/17-test-apps.md`](https://github.com/visual-check/visual-check/blob/main/docs/prd/17-test-apps.md).

## Apps

| Folder | Upstream | Pinned commit | License | Storybook | Package manager | Storybooks and ports | Stories | Disabled stories |
|---|---|---|---|---|---|---|---|---|
| `react-inspector` | storybookjs/react-inspector | `ae89c6c` | MIT | 9.1.4 | Yarn 4.17.1 | `react-inspector` on 9001 | 76 | none |
| `freecodecamp-ui` | freeCodeCamp/ui | `b0c467b` | BSD-3-Clause | 10.6.7 + addon | pnpm 12.21.0 | `freecodecamp-ui` on 6006 | 112 | 4 |
| `dnd-kit` | clauderic/dnd-kit | `ccaf3d5` | MIT | 9.1.21 | Bun 1.3.11 | `stories` on 6006, `stories-vanilla` on 6007, `stories-vue` on 6008, `stories-solid` on 6009, `stories-svelte` on 6010 | 111 (63, 10, 13, 12, 13) | 1 (1, 0, 0, 0, 0) |
| `sb11` | `apps/freecodecamp-ui`, upgraded | `b0c467b` | BSD-3-Clause | 11.0.3 | pnpm 12.21.0 | `sb11` on 6006 | 112 | 4 |
| `mantine` | mantinedev/mantine | `49e2bcb` | MIT | 10.6.3 + addon, `@storybook/nextjs` | Yarn 4.18.1 | `mantine` on 6006 | 1,810, `@mantine/core` only | 14 |
| `spartan` | spartan-ng/spartan | `556abc0` | MIT | 10.4.2 + addon, `@storybook/angular` in Nx | pnpm 10.30.3 | `ui-storybook` on 4400 | 259 | 1 |
| `primer-react` | primer/react | `d307883` | MIT | 11.0.0-beta.5 with addon-a11y, `@storybook/react-vite` | npm 11.16.0, Turbo | `react` on 6006 | 1,207 | 5 |
| `carbon` | carbon-design-system/carbon | `a8bedf3` | Apache-2.0 | 10.6.7 + addon, `@storybook/react-vite` and `@storybook/web-components-vite` | Yarn 4.10.3 | `react` on 3011, `web-components` on 6011 | 993 (545, 448) | 1 (0, 1) |
| `podman-desktop` | podman-desktop/podman-desktop | `c10e08b` | Apache-2.0 | 10.6.9 + addon, `@storybook/svelte-vite` with Svelte CSF | pnpm 12.8.1 | `storybook` on 6006 | 105, in 4 theme modes | none |

## Storybook 11

`sb11` is `freecodecamp-ui` on Storybook 11. `renovate.json` moves its Storybook packages to each newer Storybook 11
release and leaves everything else alone. Renovate needs the [Renovate GitHub App](https://github.com/apps/renovate)
installed on this repository.

## A run

1. visual-check's `pack.yml` packs its packages from one commit and uploads them, with the browser image, as one
   artifact: from visual-check's `main` for this repository's own CI (`.github/workflows/ci.yml`), or from the pull
   request's commit when visual-check's CI calls.
2. In each app's folder, `scripts/setup-app.sh <packages folder>` loads the image, installs the packed packages with
   the app's own package manager, builds the app's Storybooks and serves each one on its port.
3. The [visual-check Action](https://github.com/visual-check/action) runs `test` against the served Storybooks and the
   committed baselines.

The reusable workflow `.github/workflows/test-apps.yml` runs every app. This repository's CI calls it, and so does
visual-check's on every pull request. Its jobs:

- The `app` matrix: react-inspector, dnd-kit and sb11 on Linux, each through the Action.
- spartan through the Action, then an affected run after a change to a global stylesheet (its `UPSTREAM.md` says how).
- podman-desktop through the Action, then an affected run after a change in `packages/ui`, the `svelte-package` library
  its stories import (its `UPSTREAM.md` says how).
- The job container: react-inspector in `node:24-bookworm` with the docker CLI added, as a project whose CI runs in a
  container would. The browser joins that container's network.
- WSL: react-inspector from inside Ubuntu 24.04 in WSL on a Windows runner, with Docker Engine installed in the distro. It's
  a plain step, `scripts/run-in-wsl.sh`, because no Action can run in the distro.
- The sharded runs: freecodecamp-ui, mantine, primer-react and carbon, each 3 shards plus its consistency job, through
  the Action's reusable workflow `visual-check/action/.github/workflows/test.yml`.

Stories disabled per app are listed in each `UPSTREAM.md`.

## Disabled stories

A story that breaks, or doesn't render the same way twice, gets `visualCheck({ disable: true })` in its stories file.
Each one is listed with its reason in the app's `UPSTREAM.md`. Every other story runs, with no filters, except in
`mantine`, whose `stories` globs take `@mantine/core`'s stories and its demos only, to keep its baselines and run time
in bounds (its `UPSTREAM.md` says why).

## Browser package and image

Each app installs the packed `@visual-check/chromium` and loads the browser image from the pack artifact.
`scripts/setup-app.sh` names the loaded image through `TEST_APPS_IMAGE`, which each app's config reads. On a
visual-check browser bump's pull request, that image is the candidate its Browser package workflow pushed, which
merging publishes. Installing the browser package from npm, as visual-check's PRD 17 › A run has it, waits for a
browser package on npm.

## Rewriting the baselines

Baselines are written on Linux amd64 by `.github/workflows/update-baselines.yml`, never locally.

1. `gh workflow run update-baselines.yml -R visual-check/test-apps --ref <branch>`, then
   `gh run watch -R visual-check/test-apps <run id>`.
2. If a job fails, its step summary names each broken story and its reason. Disable each one:
   - add `parameters: { ...visualCheck({ disable: true }) }` to the story;
   - import `visualCheck` from its Storybook's `.storybook/visual-check` (a path relative to the stories file);
   - merge it with any `parameters` the story already has;
   - list the story with its reason under "Disabled stories" in the app's `UPSTREAM.md`;
   - run the workflow again.

   Do the same for a story that `test` later finds flaky. A story whose stories file fails to load can't be disabled
   this way.
3. Once every job is green, for each app:
   `find apps/<app> -path '*/node_modules' -prune -o -type d -path '*/.visual-check/baselines' -print`, remove what it
   lists, then `gh run download <run id> -R visual-check/test-apps -n baselines-<app> -D apps/<app>`.
4. Review the images, then commit.

### For a browser bump

1. Create and push a branch named exactly like the visual-check bump pull request's branch, `chromium-bump/<chromium>`.
2. `gh workflow run update-baselines.yml -R visual-check/test-apps --ref <branch> -f visual-check-ref=<branch>`, then
   steps 2–4 above on that branch, and push.
3. In visual-check, re-run all jobs of the bump pull request's CI and Browser package runs. Their test apps run from
   this branch.
4. Merge the bump pull request, then this branch.

## Running an app locally

## Licenses

Our own files are MIT (see `LICENSE`). `apps/*` keep their upstream licenses, all MIT, BSD-3-Clause or Apache-2.0, which is why
their baselines can be committed.
