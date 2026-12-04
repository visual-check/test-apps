# Upstream

[spartan-ng/spartan](https://github.com/spartan-ng/spartan) at
[`556abc09af7ca6088b1eaafaf75b45b541a8dc23`](https://github.com/spartan-ng/spartan/tree/556abc09af7ca6088b1eaafaf75b45b541a8dc23)
("chore(release): 1.11.2"), MIT (see `LICENSE`).

The setup comes from visual-check's field trial of spartan
([visual-check#228](https://github.com/visual-check/visual-check/issues/228)), on the fork's
[`visual-check-trial`](https://github.com/visual-check/spartan/tree/visual-check-trial) branch.

## Left out

- `.github/`: upstream's CI never runs from a subfolder.

Nothing else is left out.

## Storybook

One Storybook, `ui-storybook`, in `apps/ui-storybook` of a pnpm 10 / Nx 22 workspace. The project folder has a
`project.json` and no `package.json`: every dependency is in the root `package.json`. Its Nx targets run
`@storybook/angular` 10.4 (Webpack) from the workspace root, and pass `.storybook/tailwind.css`, which imports Tailwind 4
and the components' stylesheet `libs/registry/src/styles/style-nova.css`, through the builder's `styles` option. No
story or preview file imports either stylesheet. `test-app.json` builds it with
`nx run ui-storybook:build-storybook --skip-nx-cache` and serves it on port 4400, the port of its `storybook` target.

## Added for visual-check

What `visual-check init --yes` wrote, from visual-check `main` at
[`8a68c39b`](https://github.com/visual-check/visual-check/commit/8a68c39b), apart from what the other apps leave out
too: the `@visual-check/*` dependencies and the `visual:*` scripts in `package.json` and the lockfile, since the
packages are installed only at run time and never committed, and the agent skill (`.agents/` and `.claude/`).

- `visual-check.config.ts`: the `ui-storybook` Storybook with the workspace root as its folder (`dir` left out),
  `configDir` and `baselines` in `apps/ui-storybook`, on port 4400. The Nx executor runs Storybook from the workspace
  root, so its `index.json` names stories files from there
  ([visual-check#246](https://github.com/visual-check/visual-check/issues/246)).
- `apps/ui-storybook/.storybook/visual-check.ts`: the modes file.
- `apps/ui-storybook/.storybook/main.ts`: `@visual-check/storybook-addon` in `addons`, which `init`'s addon step adds
  from the workspace root ([visual-check#244](https://github.com/visual-check/visual-check/issues/244)). Its line is
  reformatted to upstream's style. Without the visual-check packages installed, Storybook warns that it can't resolve
  the addon, skips it and builds anyway.
- `.visual-check/.gitignore`: keeps nothing but itself in the report folder. The baselines are in
  `apps/ui-storybook/.visual-check/baselines`.

Also added:

- `.nvmrc`: upstream's `.node-version` (22.15.0), for the workflows, which read each app's `.nvmrc`.
- `test-app.json`: the build command, the Storybook's port and static build, and the addon, for
  `scripts/setup-app.sh`.

pnpm 10.30.3 (`packageManager`) is upstream's.

## Local changes

- Seven slider stories set `allowOverflow: true`: their thumb, at the track's end, overflows the viewport
  (`slider--range`, `slider--disabled`, `slider--min-steps-between-thumbs`, `slider--draggable-range`,
  `slider--draggable-range-only`, `slider--template-driven-form` and
  `slider--reactive-form-control-with-initial-value`).
- `aspect-ratio--default` expects its page error `ctx.ratio is not a function`, which upstream's story throws.
- `item--header` masks its images from `images.unsplash.com`, remote content a CDN can serve differently.
- One story is disabled for visual-check (see below).

## Disabled stories

| Story ID | File | Reason |
|---|---|---|
| `table--default` | `apps/ui-storybook/stories/table.stories.ts` | random data (faker) |

## The affected run

After its plain run, the `spartan` job in `.github/workflows/test-apps.yml` commits the setup's changes locally,
changes `.spartan-badge`'s `rounded-4xl` to `rounded-none` in `style-nova.css`, rebuilds the Storybook and runs
`test --affected --base HEAD`. The run must select `badge--default` and find that it differs
([visual-check#245](https://github.com/visual-check/visual-check/issues/245)).
