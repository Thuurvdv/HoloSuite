export function button(parent: HTMLElement, label: string, action: () => void) {
  const element = document.createElement("button");
  element.type = "button";
  element.title = element.ariaLabel = label;
  const icons: Record<string,string> = {
    "↑ Galaxy":"arrow-left",
    Focus:"crosshairs",Follow:"satellite",Holographic:"wave-square",Realistic:"globe",
    "2D editor":"pen-to-square","2D map":"map","Exit 3D":"right-from-bracket",
    "Explore system":"shuttle-space","Surface & landing sites":"location-dot",
    Travel:"rocket","Request travel":"rocket","Zoom in":"plus","Zoom out":"minus"
  };
  if (icons[label]) {
    const icon=document.createElement("i");
    icon.className="fa-solid fa-"+icons[label];
    icon.ariaHidden="true";
    element.append(icon);
  }
  if (!["Zoom in","Zoom out","Exit 3D"].includes(label))
    line(element,label==="↑ Galaxy" ? "Galaxy" : label,"span");
  element.onclick = action;
  parent.append(element);
  return element;
}

export function line(parent: HTMLElement, text: string, tag = "p") {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

export function select(parent: HTMLElement, label: string, items: string[][], value: string, change: (id: string) => void) {
  const element = document.createElement("select");
  element.ariaLabel = label;
  updateSelect(element, items, value);
  element.onchange = () => change(element.value);
  parent.append(element);
  return element;
}

export function updateSelect(element: HTMLSelectElement, items: string[][], value: string) {
  if (items.length !== element.length || items.some(([id, name], i) =>
    id !== element.options[i].value || name !== element.options[i].text)) {
    element.replaceChildren(...items.map(([id, name]) => new Option(name, id)));
  }
  if (element.value !== value) element.value = value;
}
