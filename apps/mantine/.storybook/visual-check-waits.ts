// wait hooks for stories that change after Storybook says they're done, on timers visual-check can't see.

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

async function until(check: () => boolean) {
  while (!check()) {
    await nextFrame();
  }
}

/**
 * Waits for a modal's or drawer's ScrollArea to mount its scrollbar. Mantine opens them on a timer, and the scrollbar
 * mounts after the open transition, from a debounced ResizeObserver callback, then shifts the content by its width.
 */
export async function waitForScrollAreaScrollbar() {
  await until(() => document.querySelector('.mantine-ScrollArea-scrollbar') !== null);
  await nextFrame();
  await nextFrame();
}

/**
 * Waits for the KeepMountedMode stories' 100 ms interval to show the kept-mounted input's ref.
 */
export async function waitForKeptMountedRef({ canvasElement }: { canvasElement: HTMLElement }) {
  await until(() => canvasElement.textContent?.includes('active input ref') ?? false);
}
