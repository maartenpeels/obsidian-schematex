import { setIcon } from "obsidian";

export interface ToolbarAction {
  icon: string;
  label: string;
  onClick: (event: MouseEvent) => void;
}

export function buildToolbar(
  actions: ToolbarAction[],
  alwaysVisible: boolean,
  doc: Document,
): HTMLElement {
  const toolbar = doc.createElement("div");
  toolbar.className = "schematex-toolbar";
  if (alwaysVisible) toolbar.classList.add("is-always-visible");
  for (const action of actions) toolbar.appendChild(buildButton(action, doc));
  return toolbar;
}

function buildButton({ icon, label, onClick }: ToolbarAction, doc: Document): HTMLButtonElement {
  const btn = doc.createElement("button");
  btn.type = "button";
  btn.className = "schematex-btn";
  btn.setAttribute("aria-label", label);
  btn.addEventListener("pointerdown", (e) => e.stopPropagation());
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    onClick(e);
  });
  setIcon(btn, icon);
  return btn;
}
