/**
 * Minimal hand-written mock of the `obsidian` module for tests. Only the
 * surface the plugin actually touches is implemented. Aliased in place of the
 * real module (which only exists inside the app) via `vitest.config.ts`.
 *
 * `activeDocument`/`activeWindow` are ambient globals in real Obsidian (set by
 * the app, declared via `declare global` in obsidian's own types) rather than
 * module exports — they're polyfilled onto `globalThis` in `test/setup.ts`.
 */

export class Component {
  private _cleanups: Array<() => void> = [];
  register(cb: () => void): void {
    this._cleanups.push(cb);
  }
  onload(): void {}
  onunload(): void {}
  /** Test helper: run onunload + registered cleanups, mirroring Obsidian. */
  unload(): void {
    this.onunload();
    for (const cb of this._cleanups.splice(0)) cb();
  }
}

export class MarkdownRenderChild extends Component {
  constructor(public containerEl: HTMLElement) {
    super();
  }
}

export class App {}

export class Plugin extends Component {
  constructor(
    public app: App,
    public manifest: unknown,
  ) {
    super();
  }
  addSettingTab(): void {}
  registerEvent(): void {}
  registerMarkdownCodeBlockProcessor(): void {}
  loadData(): Promise<unknown> {
    return Promise.resolve(null);
  }
  saveData(): Promise<void> {
    return Promise.resolve();
  }
}

export class PluginSettingTab {
  containerEl: HTMLElement = document.createElement("div");
  constructor(
    public app: App,
    public plugin: unknown,
  ) {}
  display(): void {}
}

class DropdownComponent {
  private value = "";
  addOptions(): this {
    return this;
  }
  setValue(v: string): this {
    this.value = v;
    return this;
  }
  getValue(): string {
    return this.value;
  }
  onChange(): this {
    return this;
  }
}

class TextComponent {
  setPlaceholder(): this {
    return this;
  }
  setValue(): this {
    return this;
  }
  onChange(): this {
    return this;
  }
}

export class Setting {
  constructor(public containerEl: HTMLElement) {}
  setName(): this {
    return this;
  }
  setDesc(): this {
    return this;
  }
  addDropdown(cb: (d: DropdownComponent) => void): this {
    cb(new DropdownComponent());
    return this;
  }
  addText(cb: (t: TextComponent) => void): this {
    cb(new TextComponent());
    return this;
  }
}

export class Modal {
  containerEl: HTMLElement = document.createElement("div");
  modalEl: HTMLElement = document.createElement("div");
  contentEl: HTMLElement = document.createElement("div");
  titleEl: HTMLElement = document.createElement("div");
  constructor(public app: App) {}
  open(): void {
    this.onOpen();
  }
  close(): void {
    this.onClose();
  }
  onOpen(): void {}
  onClose(): void {}
}

class MenuItem {
  setTitle(): this {
    return this;
  }
  setIcon(): this {
    return this;
  }
  onClick(): this {
    return this;
  }
}

export class Menu {
  addItem(cb: (item: MenuItem) => void): this {
    cb(new MenuItem());
    return this;
  }
  showAtMouseEvent(): void {}
}

export class Notice {
  constructor(public message: string) {}
}

export function setIcon(el: HTMLElement, icon: string): void {
  el.setAttribute("data-icon", icon);
}
