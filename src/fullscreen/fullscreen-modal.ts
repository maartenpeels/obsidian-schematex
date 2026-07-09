import { App, Modal } from "obsidian";
import { DiagramViewport } from "../viewport/diagram-viewport";
import type { SchematexSettings } from "../settings/settings";

export class FullscreenModal extends Modal {
  private viewport?: DiagramViewport;

  constructor(
    app: App,
    private readonly svg: SVGSVGElement,
    private readonly settings: SchematexSettings,
    private readonly exportBaseName: string,
  ) {
    super(app);
  }

  onOpen(): void {
    this.modalEl.addClass("schematex-fullscreen-modal");
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("schematex-fullscreen-content");

    const clone = this.svg.cloneNode(true) as SVGSVGElement;
    this.viewport = new DiagramViewport(contentEl, clone, {
      settings: { ...this.settings, fitMode: "fit-contain" },
      exportBaseName: this.exportBaseName,
      fillContainer: true,
    });
    this.viewport.mount();
  }

  onClose(): void {
    this.viewport?.destroy();
    this.viewport = undefined;
    this.contentEl.empty();
  }
}
