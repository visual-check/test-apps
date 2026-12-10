# Upstream

[podman-desktop/podman-desktop](https://github.com/podman-desktop/podman-desktop) at
[`c10e08b59ae6a9896bedbb19eb8f15cfe39b8dcf`](https://github.com/podman-desktop/podman-desktop/tree/c10e08b59ae6a9896bedbb19eb8f15cfe39b8dcf)
("test(renderer): cover back/forward navigation button tooltips"), Apache-2.0 (see `LICENSE`).

The setup comes from visual-check's field trial of podman-desktop
([visual-check#231](https://github.com/visual-check/visual-check/issues/231)), on the fork's
[`visual-check-rerun-0.2.6`](https://github.com/visual-check/podman-desktop/tree/visual-check-rerun-0.2.6) branch.

## Left out

- `.github/`: upstream's CI never runs from a subfolder.
- The website's images and videos (`.png`, `.jpg`, `.gif`, `.webp` and `.webm` under `website/`): 214 MB of the
  copy's 242 MB. The website stays a workspace package, so the install and the lockfile are upstream's, but it can't be
  built. No story or Storybook file reaches it.

Nothing else is left out.

## Storybook

One Storybook, `storybook`, in `storybook/` of a pnpm 12 workspace: Storybook 10.6 on `@storybook/svelte-vite`, with
Svelte 5 stories in `.stories.svelte` files (`@storybook/addon-svelte-csf`), Tailwind 4, and its themes from
`@storybook/addon-themes`. Its stories import `@podman-desktop/ui-svelte`, the `svelte-package` library in
`packages/ui`, through the library's `dist`. `test-app.json` builds it with upstream's `storybook:build`: the library
(`build:ui`), then the gitignored `storybook/.storybook/themes.css` (`storybook:css`), then the Storybook. It's served on
port 6006.

pnpm 12.8.1 (`packageManager`), its `minimumReleaseAge: 1440` and Node 24 (`.nvmrc`) are upstream's. The visual-check
packages are installed from their packed files at run time, which the release age doesn't hold back, and are never
committed. `scripts/setup-app.sh` sets `ELECTRON_SKIP_BINARY_DOWNLOAD=1`: the install would download Electron, which the
Storybook doesn't need.

## Added for visual-check

What the trial kept, from `visual-check init` and its own changes, apart from what the other apps leave out too: the
`@visual-check/*` dependencies, the `visual:*` scripts, `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, the lockfile
changes and the agent skill with its Biome ignore.

- `visual-check.config.ts`: the `storybook` Storybook on port 6006, and `affected.selectAll` for the three sources
  `storybook:css` generates `themes.css` from (`packages/main/src/plugin/color-registry.ts`,
  `tailwind-color-palette.json` and `scripts/generate-stylesheet.ts`), since a change to a gitignored file can't be
  traced ([visual-check#281](https://github.com/visual-check/visual-check/issues/281)).
- `storybook/.storybook/visual-check.ts`: the modes file, with three modes beside the default light theme: `dark`,
  `hc-light` and `hc-dark`, each setting the themes addon's `theme` global.
- `storybook/.storybook/preview.ts`: every story in the three modes.
- `storybook/.storybook/main.ts`: `@visual-check/storybook-addon` in `addons`.
- `.visual-check/.gitignore` and `storybook/.visual-check/.gitignore`: keep the baselines and nothing else visual-check
  writes.
- `test-app.json`: the build command, the Storybook's port and static build, and the addon, for
  `scripts/setup-app.sh`.

## Local changes

- The Table stories set `allowOverflow: true`: their rows reach 3 px past the right edge of the page.

## Disabled stories

None.

## The affected run

After its plain run, the `podman-desktop` job in `.github/workflows/test-apps.yml` commits the setup's changes locally,
changes the checkbox's `p-2` to `p-3` in `packages/ui/src/lib/checkbox/Checkbox.svelte`, rebuilds the library and the
Storybook and runs `test --affected --base HEAD`. The run must select stories through the library's source, without a
fallback to every story, and find that `checkbox--basic` differs
([visual-check#280](https://github.com/visual-check/visual-check/issues/280)).
