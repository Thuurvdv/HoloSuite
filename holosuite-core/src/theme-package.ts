import { themeAssetHref, type CustomThemeDraft, type ThemeTargetDescriptor } from "../../shared/src/themes.js";
import { normalizeThemeDraft, objectRecord, onlyKeys } from "./theme-registry.js";
import { ENTRY_LIMIT, packThemeZip, readBounded, unpackThemeZip, ZIP_LIMIT } from "./theme-zip.js";

const IMAGE_LIMIT = 4096;
const PNG = [137, 80, 78, 71, 13, 10, 26, 10];
const text = new TextDecoder("utf-8", { fatal: true });

function imageError(): never {
  throw new Error("HOLOSUITE.Themes.Error.Image");
}

function dimensionsOK(width: number, height: number) {
  return width >= 1 && height >= 1 && width <= IMAGE_LIMIT && height <= IMAGE_LIMIT;
}

export function inspectThemeImage(bytes: Uint8Array, name: string) {
  if (bytes.length < 24 || bytes.length > ENTRY_LIMIT) imageError();
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const ascii = (offset: number, length: number) => String.fromCharCode(...bytes.subarray(offset, offset + length));
  const uint24 = (offset: number) => bytes[offset] + (bytes[offset + 1] << 8) + (bytes[offset + 2] << 16);
  let width = 0;
  let height = 0;
  let type: string;
  if (/\.png$/i.test(name) && PNG.every((byte, index) => bytes[index] === byte)) {
    if (view.getUint32(8) !== 13 || ascii(12, 4) !== "IHDR") imageError();
    width = view.getUint32(16);
    height = view.getUint32(20);
    type = "image/png";
    let sawData = false;
    let complete = false;
    for (let offset = 8; offset + 12 <= bytes.length;) {
      const length = view.getUint32(offset);
      const kind = ascii(offset + 4, 4);
      offset += length + 12;
      if (offset > bytes.length || ["acTL", "fcTL", "fdAT"].includes(kind)) imageError();
      if (kind === "IDAT") sawData = true;
      if (kind === "IEND") {
        complete = offset === bytes.length && length === 0;
        break;
      }
    }
    if (!complete || !sawData) imageError();
  } else if (/\.webp$/i.test(name) && ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") {
    if (view.getUint32(4, true) + 8 !== bytes.length) imageError();
    type = "image/webp";
    let offset = 12;
    let canvasWidth = 0;
    let canvasHeight = 0;
    for (; offset + 8 <= bytes.length;) {
      const kind = ascii(offset, 4);
      const size = view.getUint32(offset + 4, true);
      const start = offset + 8;
      offset = start + size + size % 2;
      if (offset > bytes.length || kind === "ANIM" || kind === "ANMF") imageError();
      if (kind === "VP8X") {
        if (start !== 20 || size !== 10 || bytes[start] & 2) imageError();
        canvasWidth = uint24(start + 4) + 1;
        canvasHeight = uint24(start + 7) + 1;
      }
      if (kind === "VP8L") {
        if (size < 5 || bytes[start] !== 0x2f || width) imageError();
        const packed = view.getUint32(start + 1, true);
        width = (packed & 0x3fff) + 1;
        height = ((packed >>> 14) & 0x3fff) + 1;
      }
      if (kind === "VP8 ") {
        if (size < 10 || ascii(start + 3, 3) !== "\x9d\x01\x2a" || bytes[start] & 1 || width) imageError();
        width = view.getUint16(start + 6, true) & 0x3fff;
        height = view.getUint16(start + 8, true) & 0x3fff;
      }
    }
    if (offset !== bytes.length || (canvasWidth && (canvasWidth !== width || canvasHeight !== height))) imageError();
  } else {
    imageError();
  }
  if (!dimensionsOK(width, height)) imageError();
  return { type, width, height };
}

export async function checkThemeImage(bytes: Uint8Array, name: string) {
  const format = inspectThemeImage(bytes, name);
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: format.type }));
      const valid = bitmap.width === format.width && bitmap.height === format.height;
      bitmap.close();
      if (!valid) imageError();
    } catch {
      imageError();
    }
  }
  return format;
}

export interface ThemePackage {
  target: ThemeTargetDescriptor;
  draft: CustomThemeDraft;
  assets: Map<string, Uint8Array>;
}

function transformAssets(target: ThemeTargetDescriptor, draft: CustomThemeDraft, replace: (path: string) => string) {
  const fields = new Map(target.fields.map(field => [field.id, field]));
  for (const [id, value] of Object.entries(draft.overrides)) {
    if (fields.get(id)?.type === "image" && typeof value === "string") draft.overrides[id] = replace(value);
    // A frame without a path only changes insets and inherits bundled artwork, so there is nothing to copy.
    if (fields.get(id)?.type === "frame" && typeof value === "object" && value.path) draft.overrides[id] = { ...value, path: replace(value.path) };
  }
}

export function remapThemePackage({ target, draft }: ThemePackage, paths: ReadonlyMap<string, string>) {
  const remapped = normalizeThemeDraft(target, draft);
  transformAssets(target, remapped, path => {
    const installed = paths.get(path);
    if (!installed) throw new Error("HOLOSUITE.Themes.Error.Asset");
    return installed;
  });
  return normalizeThemeDraft(target, remapped);
}

export async function readThemePackage(file: Blob, targets: readonly ThemeTargetDescriptor[]): Promise<ThemePackage> {
  if (file.size > ZIP_LIMIT) throw new Error("HOLOSUITE.Themes.Error.Archive");
  const files = await unpackThemeZip(new Uint8Array(await file.arrayBuffer()));
  let manifest: Record<string, unknown>;
  try {
    manifest = objectRecord(JSON.parse(text.decode(files.get("theme.json")!)));
  } catch {
    throw new Error("HOLOSUITE.Themes.Error.Manifest");
  }
  if (!onlyKeys(manifest, ["schemaVersion", "targetSchemaVersion", "targetId", "baseTheme", "name", "overrides", "author", "license"])
    || manifest.schemaVersion !== 1) throw new Error("HOLOSUITE.Themes.Error.Manifest");
  for (const key of ["author", "license"]) {
    if (Object.hasOwn(manifest, key) && (typeof manifest[key] !== "string" || String(manifest[key]).length > 160)) throw new Error("HOLOSUITE.Themes.Error.Manifest");
  }
  const target = targets.find(entry => entry.id === manifest.targetId);
  if (!target) throw new Error("HOLOSUITE.Themes.Error.Target");
  if (target.schemaVersion !== manifest.targetSchemaVersion) throw new Error("HOLOSUITE.Themes.Error.Schema");
  const draft = normalizeThemeDraft(target, { name: manifest.name, base: manifest.baseTheme, overrides: manifest.overrides });
  const assets = new Map<string, Uint8Array>();
  transformAssets(target, draft, path => {
    // Packages are self-contained; links to hosted artwork would break in another world.
    if (/^https?:\/\//i.test(path)) throw new Error("HOLOSUITE.Themes.Error.RemoteAsset", { cause: path });
    if (!path.startsWith("assets/") || !files.has(path)) throw new Error("HOLOSUITE.Themes.Error.Asset", { cause: path });
    assets.set(path, files.get(path)!);
    return path;
  });
  for (const [name, data] of files) {
    if (name === "theme.json") continue;
    if (name !== "preview.webp" && !assets.has(name)) throw new Error("HOLOSUITE.Themes.Error.UnusedAsset", { cause: name });
    await checkThemeImage(data, name);
  }
  return { target, draft, assets };
}

async function downloadAsset(path: string) {
  const href = themeAssetHref(path);
  const sameOrigin = new URL(href).origin === location.origin;
  // Hosted storage (Forge, S3) needs CORS; local Data must not redirect anywhere else.
  const response = await fetch(href, sameOrigin ? { redirect: "error", credentials: "same-origin" } : { credentials: "omit", mode: "cors" });
  if (!response.ok || !response.body || Number(response.headers.get("content-length")) > ENTRY_LIMIT) {
    throw new Error("HOLOSUITE.Themes.Error.Asset");
  }
  return readBounded(response.body, ENTRY_LIMIT);
}

export async function exportThemePackage(target: ThemeTargetDescriptor, rawDraft: CustomThemeDraft,
  loadAsset: (path: string) => Promise<Uint8Array> = downloadAsset) {
  const draft = normalizeThemeDraft(target, rawDraft);
  const names = new Map<string, string>();
  transformAssets(target, draft, path => {
    const extension = (/^https?:\/\//i.test(path) ? new URL(path).pathname : path).split(".").at(-1)!.toLowerCase();
    if (!names.has(path)) names.set(path, "assets/image-" + (names.size + 1) + "." + extension);
    return names.get(path)!;
  });
  const files = new Map<string, Uint8Array>();
  files.set("theme.json", new TextEncoder().encode(JSON.stringify({
    schemaVersion: 1, targetSchemaVersion: target.schemaVersion, targetId: target.id,
    baseTheme: draft.base, name: draft.name, overrides: draft.overrides
  }, null, 2)));
  let size = files.get("theme.json")!.length;
  for (const [path, name] of names) {
    let bytes: Uint8Array;
    try {
      bytes = await loadAsset(path);
    } catch {
      // Name the file so the GM knows which artwork to replace or re-upload.
      throw new Error("HOLOSUITE.Themes.Error.ExportAsset", { cause: path });
    }
    await checkThemeImage(bytes, name);
    size += bytes.length;
    if (size > ZIP_LIMIT) throw new Error("HOLOSUITE.Themes.Error.Archive");
    files.set(name, bytes);
  }
  return packThemeZip(files);
}
