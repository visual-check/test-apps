# Upstream

[mantinedev/mantine](https://github.com/mantinedev/mantine) at
[`49e2bcbfe10f2b231370cd7761d7e777dcca5f16`](https://github.com/mantinedev/mantine/tree/49e2bcbfe10f2b231370cd7761d7e777dcca5f16)
("[release] Version: 9.8.3"), MIT (see `LICENSE`).

The setup comes from visual-check's field trial of mantine
([visual-check#227](https://github.com/visual-check/visual-check/issues/227)), on the fork's
[`visual-check-trial`](https://github.com/visual-check/mantine/tree/visual-check-trial) branch.

## Left out

- `.github/`: upstream's CI never runs from a subfolder.
- `.claude/`: upstream's settings for agents working on mantine.
- `CONTEXT.md` and `docs`: symlinks to a maintainer's own folders, which don't exist anywhere else.

Nothing else is left out.

## Storybook

One Storybook, `mantine`, at the root of a Yarn 4 monorepo with 35 packages, built by `@storybook/nextjs` on Webpack
and served on port 6006.

## Only `@mantine/core`

Unlike the other apps, this one doesn't run every story. Upstream's Storybook has 3,841 stories in 532 files, which
would give about 178 MB of baselines and add about 60 runner minutes to every visual-check pull request. The copy runs
`@mantine/core`'s stories and its demos: 1,810 stories in 245 files. The Next.js, Webpack and monorepo coverage doesn't
depend on how many stories run.

The date-heavy packages, `@mantine/dates` and `@mantine/schedule`, are among those left out. No `@mantine/core` story
shows today's date, so the copy doesn't pin the clock.

## Added for visual-check

- `visual-check.config.ts`: the config, with the `mantine` Storybook on port 6006.
- `.storybook/visual-check.ts`: the modes file `visual-check init` writes.
- `.visual-check/.gitignore`: keeps the baselines and nothing else visual-check writes.
- `test-app.json`: the build command, the Storybook's port and static build, and the addon, for
  `scripts/setup-app.sh`.

Node 26 (`.nvmrc`) and Yarn 4.18.1 (`packageManager`) are upstream's. The visual-check packages are installed only at
run time and are never committed.

## Local changes

- `.storybook/main.ts`: the `stories` globs are narrowed to `packages/@mantine/core/src` and
  `packages/@docs/demos/src/demos/core` (see "Only `@mantine/core`" above), and `@visual-check/storybook-addon` is
  registered. Without the visual-check packages installed, Storybook warns that it can't resolve the addon, skips it
  and builds anyway.
- `.storybook/preview.tsx`: a `wait` hook makes visual-check wait for Shiki before it captures a story that shows a
  code block. Shiki loads and highlights after the story renders, so without it 56 demos broke as
  `changed-after-capture` in the trial. `loadShiki` keeps the highlighter it creates, so the hook and the adapter share
  one.
- Five stories set `allowOverflow: true`: `aspectratio--unstyled`, and four slider stories whose thumb, at the track's
  end, overflows the viewport by 1 px (`alphaslider--usage`, `hueslider--usage`, `colorpicker--separate-alpha-slider`
  and `colorpicker--separate-hue-slider`).
- `.storybook/visual-check-waits.ts`: `wait` hooks for four Modal and Drawer stories that change after Storybook says
  they're done, on timers visual-check can't see. `waitForScrollAreaScrollbar` waits for the scroll area's scrollbar,
  which mounts after the open transition and shifts the content by its width (`modal--autosize-scrollarea`,
  `drawer--scrollbar-with-offset`). `waitForKeptMountedRef` waits for the story's 100 ms interval to show the kept
  input's ref (`modal--keep-mounted-mode`, `drawer--keep-mounted-mode`).
- 14 stories are disabled for visual-check (see below).

## Disabled stories

| Story ID | File | Reason |
|---|---|---|
| `tree--large-tree-no-drag-drop` | `packages/@mantine/core/src/components/Tree/Tree.story.tsx` | random data |
| `tree--large-tree-with-drag-drop` | `packages/@mantine/core/src/components/Tree/Tree.story.tsx` | random data |
| `tree--virtualized` | `packages/@mantine/core/src/components/Tree/Tree.story.tsx` | random data |
| `tree--demo-virtualized` | `packages/@docs/demos/src/demos/core/Tree/Tree.demos.story.tsx` | random data |
| `pagination--demo-with-content` | `packages/@docs/demos/src/demos/core/Pagination/Pagination.demos.story.tsx` | random data |
| `colorinput--demo-right-section` | `packages/@docs/demos/src/demos/core/ColorInput/ColorInput.demos.story.tsx` | random data |
| `aspectratio--demo-map` | `packages/@docs/demos/src/demos/core/AspectRatio/AspectRatio.demos.story.tsx` | remote embed |
| `aspectratio--demo-video` | `packages/@docs/demos/src/demos/core/AspectRatio/AspectRatio.demos.story.tsx` | remote embed |
| `backgroundimage--usage` | `packages/@mantine/core/src/components/BackgroundImage/BackgroundImage.story.tsx` | remote image |
| `backgroundimage--unstyled` | `packages/@mantine/core/src/components/BackgroundImage/BackgroundImage.story.tsx` | remote image |
| `accordion--keep-mounted-mode` | `packages/@mantine/core/src/components/Accordion/Accordion.story.tsx` | doesn't render the same way twice, not investigated |
| `floatingindicator--scaled-element` | `packages/@mantine/core/src/components/FloatingIndicator/FloatingIndicator.story.tsx` | doesn't render the same way twice, not investigated |
| `modal--fullscreen-with-scroll-area` | `packages/@mantine/core/src/components/Modal/Modal.story.tsx` | pointer at (0,0) |
| `drawer--autosize-scrollarea` | `packages/@mantine/core/src/components/Drawer/Drawer.story.tsx` | pointer at (0,0) |

The random-data stories build their data with `Math.random`. visual-check's `randomSeed` wouldn't hold them: a capture
page is reused from one story to the next, so the sequence a story gets depends on which stories ran before it on that
page.

The two "pointer at (0,0)" stories open a scroll area that covers the page's top-left corner. Mantine's ScrollArea shows
its scrollbar on `pointerenter` (`type: 'hover'`), and during a capture the page gets `pointerover` and `pointerenter`
at (0,0) around the full-page viewport growth, in some loads and not others. So the scrollbar shows in one load and not
the next. The same stories with the scroll area away from that corner run with a `wait` hook. They come back when
[visual-check#254](https://github.com/visual-check/visual-check/issues/254) is fixed.
