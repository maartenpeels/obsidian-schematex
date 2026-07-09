import { Plugin } from "obsidian";
import { DEFAULT_SETTINGS, mergeSettings, type SchematexSettings } from "./settings/settings";
import { SchematexSettingTab } from "./settings/settings-tab";
import { DiagramRenderChild } from "./diagram-render-child";

/** Code fence languages that render as diagrams. */
const CODE_BLOCK_LANGS = ["schematex", "stx"] as const;

export default class SchematexPlugin extends Plugin {
  settings: SchematexSettings = { ...DEFAULT_SETTINGS };

  /** Live render children, used to re-render on theme/settings changes. */
  private readonly diagrams = new Set<DiagramRenderChild>();

  async onload(): Promise<void> {
    await this.loadSettings();

    for (const lang of CODE_BLOCK_LANGS) {
      this.registerMarkdownCodeBlockProcessor(lang, (source, el, ctx) => {
        const child = new DiagramRenderChild(el, this.app, source, () => this.settings);
        this.diagrams.add(child);
        // Deregister when the block leaves the DOM so the set never leaks.
        child.register(() => this.diagrams.delete(child));
        ctx.addChild(child);
      });
    }

    // Re-render on theme change (or theme/snippet reload) so diagrams stay in sync.
    this.registerEvent(this.app.workspace.on("css-change", () => this.refreshAllDiagrams()));

    this.addSettingTab(new SchematexSettingTab(this.app, this));
  }

  onunload(): void {
    this.diagrams.clear();
  }

  /** Re-render every live diagram (theme or settings changed). */
  refreshAllDiagrams(): void {
    for (const child of this.diagrams) {
      child.rerender();
    }
  }

  async loadSettings(): Promise<void> {
    this.settings = mergeSettings(await this.loadData());
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    this.refreshAllDiagrams();
  }
}
