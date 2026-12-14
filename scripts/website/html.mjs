const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => entities[character]);

export function webUrl(value) {
  if (typeof value !== "string" || /[\s\\<>"']/u.test(value)) throw new Error(`Invalid URL: ${value}`);
  if (/^(?:\/(?!\/)|assets\/|#)/.test(value)) {
    if (decodeURIComponent(value).includes("..")) throw new Error(`Invalid local URL: ${value}`);
    return escapeHtml(value);
  }
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password) throw new Error(`Invalid external URL: ${value}`);
  const externalAsset = /(?:\.zip$|\/module\.json$|(?:manifest|download)[^/]*\/?$)/i.test(url.pathname);
  const foundryStorage = url.hostname.endsWith(".foundryvtt.com") && url.hostname !== "foundryvtt.com";
  if (externalAsset || foundryStorage) throw new Error(`Package download URL: ${value}`);
  return escapeHtml(url.href);
}

export const link = (url, label, attrs = "") => `<a href="${webUrl(url)}"${attrs}>${escapeHtml(label)}</a>`;
export const moduleIcon = (src) => `<span class="module-icon" aria-hidden="true" style="--module-icon: url('${webUrl(src)}')"></span>`;
const inline = (value) => escapeHtml(value).replace(/\x60([^\x60]+)\x60/g, (_, plain) => `<code>${plain}</code>`);
export const paragraphs = (items = []) => items.map((item) => `<p>${inline(item)}</p>`).join("\n");
export const list = (items = [], type = "ul") => items.length ? `<${type}>${items.map(item => `<li>${inline(item)}</li>`).join("")}</${type}>` : "";
export const section = ({ id, title, body }) => `<section class="doc-section" id="${escapeHtml(id)}"><h2>${escapeHtml(title)}</h2>${body}</section>`;
