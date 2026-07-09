import { Menu, Notice } from "obsidian";
import { downloadSvg } from "./export-svg";
import { downloadPng } from "./export-png";

export function openExportMenu(svg: SVGSVGElement, baseName: string, event: MouseEvent): void {
  const menu = new Menu();
  menu.addItem((item) =>
    item
      .setTitle("Export as SVG")
      .setIcon("file-code")
      .onClick(() => downloadSvg(svg, baseName)),
  );
  menu.addItem((item) =>
    item
      .setTitle("Export as PNG")
      .setIcon("image")
      .onClick(() => {
        downloadPng(svg, baseName).catch((err) => {
          new Notice(`Schematex: PNG export failed — ${errorMessage(err)}`);
        });
      }),
  );
  menu.showAtMouseEvent(event);
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}
