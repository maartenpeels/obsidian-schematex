/**
 * Polyfills Obsidian's ambient `activeDocument`/`activeWindow` globals (set by
 * the real app, declared via `declare global` in obsidian's own types) so
 * source code referencing them works under happy-dom, which only provides a
 * single `document`/`window`.
 */
(globalThis as unknown as { activeDocument: Document }).activeDocument = document;
(globalThis as unknown as { activeWindow: Window }).activeWindow = window;
