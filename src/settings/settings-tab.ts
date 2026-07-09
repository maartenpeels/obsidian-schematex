import { App, PluginSettingTab, Setting } from "obsidian";
import type SchematexPlugin from "../main";
import { MIN_MAX_HEIGHT, type FitMode, type ScrollBehavior, type ZoomControlsVisibility } from "./settings";
import { SCHEMATEX_THEMES } from "../render/theme";

export class SchematexSettingTab extends PluginSettingTab {
  constructor(app: App, private readonly plugin: SchematexPlugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("Zoom controls")
      .setDesc("When to show the zoom, fullscreen and export buttons over a diagram.")
      .addDropdown((d) =>
        d
          .addOptions({ always: "Always", hover: "On hover", never: "Never" })
          .setValue(this.plugin.settings.zoomControls)
          .onChange(async (value) => {
            this.plugin.settings.zoomControls = value as ZoomControlsVisibility;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("Max inline height")
      .setDesc(`Cap on a diagram's inline height, in pixels (minimum ${MIN_MAX_HEIGHT}).`)
      .addText((t) =>
        t
          .setPlaceholder("500")
          .setValue(String(this.plugin.settings.maxHeight))
          .onChange(async (value) => {
            const parsed = Number.parseInt(value, 10);
            if (!Number.isFinite(parsed)) return;
            this.plugin.settings.maxHeight = Math.max(MIN_MAX_HEIGHT, parsed);
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("Default fit")
      .setDesc("How a diagram is scaled when it first renders.")
      .addDropdown((d) =>
        d
          .addOptions({
            "fit-width": "Fit width",
            "fit-contain": "Fit within height",
            "actual-size": "Actual size",
          })
          .setValue(this.plugin.settings.fitMode)
          .onChange(async (value) => {
            this.plugin.settings.fitMode = value as FitMode;
            await this.plugin.saveSettings();
          }),
      );

    const themeOptions: Record<string, string> = { auto: "Auto (match Obsidian)" };
    for (const theme of SCHEMATEX_THEMES) {
      themeOptions[theme] = theme.charAt(0).toUpperCase() + theme.slice(1);
    }
    new Setting(containerEl)
      .setName("Theme")
      .setDesc("Diagram theme. Auto follows Obsidian's light/dark appearance.")
      .addDropdown((d) =>
        d
          .addOptions(themeOptions)
          .setValue(this.plugin.settings.themeSource)
          .onChange(async (value) => {
            this.plugin.settings.themeSource = value;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("Scroll behavior")
      .setDesc("How scrolling over a diagram behaves.")
      .addDropdown((d) =>
        d
          .addOptions({
            "zoom-needs-modifier": "Scroll pans, Ctrl/⌘ + scroll zooms",
            "page-scroll": "Scroll the page (Ctrl/⌘ + scroll zooms)",
          })
          .setValue(this.plugin.settings.scrollBehavior)
          .onChange(async (value) => {
            this.plugin.settings.scrollBehavior = value as ScrollBehavior;
            await this.plugin.saveSettings();
          }),
      );
  }
}
