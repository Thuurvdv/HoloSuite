import assert from "node:assert/strict";
import test from "node:test";
import { deflateRawSync } from "node:zlib";
import { inspectThemeImage, exportThemePackage, readThemePackage, remapThemePackage } from "../../.tmp-tests/themes/holosuite-core/src/theme-package.js";
import { packThemeZip, unpackThemeZip } from "../../.tmp-tests/themes/holosuite-core/src/theme-zip.js";

const pixel = new Uint8Array(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jf2kAAAAASUVORK5CYII=", "base64"));
const target = {
  id: "board", label: "Board", schemaVersion: 1, defaultTheme: "fantasy",
  builtIns: [{ id: "fantasy", name: "Board", values: {} }],
  fields: [
    { id: "color", type: "color" },
    { id: "background", type: "image", mode: "tile" },
    { id: "frame", type: "frame", minSlice: 1, maxSlice: 40, minWidth: 4, maxWidth: 20 }
  ]
};
const manifest = {
  schemaVersion: 1, targetSchemaVersion: 1, targetId: "board", name: "Guild",
  baseTheme: "fantasy", overrides: { color: "#333333" }
};
const encode = value => new TextEncoder().encode(JSON.stringify(value));
function pack(value, assets = []) {
  return new Blob([packThemeZip(new Map([["theme.json", encode(value)], ...assets]))]);
}
const decode = blob => readThemePackage(blob, [target]);

test("exports artwork once and remaps every use for the destination world", async () => {
  const source = "worlds/first/art/pixel.png";
  let reads = 0;
  const bytes = await exportThemePackage(target, {
    name: "Guild", base: "fantasy", overrides: {
      background: source, frame: { path: source, width: 10, slice: 4 }, color: "#AA8833"
    }
  }, async path => {
    assert.equal(path, source);
    reads++;
    return pixel;
  });
  const result = await decode(new Blob([bytes]));
  assert.equal(reads, 1);
  assert.deepEqual([...result.assets.keys()], ["assets/image-1.png"]);
  const secondWorld = "worlds/another/holosuite/themes/board/imported/art.png";
  const draft = remapThemePackage(result, new Map([["assets/image-1.png", secondWorld]]));
  assert.equal(draft.overrides.background, secondWorld);
  assert.equal(draft.overrides.frame.path, secondWorld);
  assert.equal(draft.overrides.color, "#aa8833");
  assert.doesNotMatch(new TextDecoder().decode(bytes), /worlds\/first/);
});

test("rejects malformed, incompatible, remote, duplicated and extraneous data", async () => {
  await assert.rejects(decode(pack({ ...manifest, targetSchemaVersion: 2 })), /Error.Schema/);
  await assert.rejects(decode(pack({ ...manifest, targetId: "disabled" })), /Error.Target/);
  await assert.rejects(decode(pack({ ...manifest, html: "<b>" })), /Error.Manifest/);
  await assert.rejects(decode(pack({ ...manifest, overrides: { background: "https://example.com/image.png" } })), /Error.RemoteAsset/);
  await assert.rejects(decode(pack({ ...manifest, overrides: { background: "assets/missing.png" } })), /Error.Asset/);
  await assert.rejects(decode(pack(manifest, [["assets/extra.png", pixel]])), /Error.UnusedAsset/);
  assert.throws(() => pack(manifest, [["assets/P.png", pixel], ["assets/p.png", pixel]]), /Error.Archive/);
  assert.throws(() => pack(manifest, [["assets/../../escape.png", pixel]]), /Error.Archive/);
});

test("rejects disguised, oversized and truncated images before upload", async () => {
  assert.deepEqual(inspectThemeImage(pixel, "image.png"), { type: "image/png", width: 1, height: 1 });
  assert.throws(() => inspectThemeImage(pixel, "image.webp"), /Error.Image/);
  const hostileDimensions = pixel.slice();
  new DataView(hostileDimensions.buffer).setUint32(16, 4097);
  assert.throws(() => inspectThemeImage(hostileDimensions, "image.png"), /Error.Image/);
  assert.throws(() => inspectThemeImage(pixel.subarray(0, -4), "image.png"), /Error.Image/);
  await assert.rejects(decode(pack({ ...manifest, overrides: { background: "assets/fake.webp" } }, [["assets/fake.webp", pixel]])), /Error.Image/);
});

test("matches local and central entry metadata and rejects symlinks, forged sizes and checksum changes", async () => {
  const original = packThemeZip(new Map([["theme.json", encode(manifest)]]));
  const corrupted = modify => {
    const bytes = original.slice();
    const view = new DataView(bytes.buffer);
    const central = view.getUint32(bytes.length - 6, true);
    modify(view, central, bytes);
    return unpackThemeZip(bytes);
  };
  await assert.rejects(corrupted((view, central) => view.setUint32(central + 38, 0xa0000000, true)), /Error.ArchiveLink/);
  await assert.rejects(corrupted((view, central) => view.setUint32(central + 24, 90 * 1024, true)), /Error.Archive/);
  await assert.rejects(corrupted((_view, _central, bytes) => { bytes[41] ^= 1; }), /Error.Archive/);
  await assert.rejects(corrupted((_view, _central, bytes) => { bytes[30] ^= 1; }), /Error.Archive/);
});

test("checks actual DEFLATE expansion against the ZIP entry budget", async () => {
  const nameLength = "theme.json".length;
  const content = encode(manifest);
  const stored = packThemeZip(new Map([["theme.json", content]]));
  const compressed = deflateRawSync(content);
  const localHeader = 30 + nameLength;
  const oldCentral = localHeader + content.length;
  const newCentral = localHeader + compressed.length;
  const archive = Buffer.concat([stored.subarray(0, localHeader), compressed, stored.subarray(oldCentral)]);
  const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength);
  view.setUint16(8, 8, true);
  view.setUint32(18, compressed.length, true);
  view.setUint16(newCentral + 10, 8, true);
  view.setUint32(newCentral + 20, compressed.length, true);
  view.setUint32(archive.length - 6, newCentral, true);
  assert.deepEqual((await decode(new Blob([archive]))).draft.overrides.color, "#333333");
  view.setUint32(22, content.length - 1, true);
  view.setUint32(newCentral + 24, content.length - 1, true);
  await assert.rejects(decode(new Blob([archive])), /Error.Archive/);
});

// Real-world archives built with common tools. Each holds theme.json and assets/wood.png.
function zipFrom(entries, { wrapper = "", streamed = false, comment = "" } = {}) {
  const parts = [];
  const central = [];
  let offset = 0;
  for (const [rawName, data] of entries) {
    const name = Buffer.from(wrapper + rawName);
    const directory = rawName.endsWith("/");
    const body = directory ? Buffer.alloc(0) : deflateRawSync(data);
    const crc = directory ? 0 : crc32(data);
    const size = directory ? 0 : data.length;
    const flags = streamed && !directory ? 0x0808 : 0x0800;
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(flags, 6);
    local.writeUInt16LE(directory ? 0 : 8, 8);
    if (!(flags & 8)) { local.writeUInt32LE(crc, 14); local.writeUInt32LE(body.length, 18); local.writeUInt32LE(size, 22); }
    local.writeUInt16LE(name.length, 26);
    const descriptor = flags & 8 ? Buffer.alloc(16) : Buffer.alloc(0);
    if (flags & 8) { descriptor.writeUInt32LE(0x08074b50, 0); descriptor.writeUInt32LE(crc, 4); descriptor.writeUInt32LE(body.length, 8); descriptor.writeUInt32LE(size, 12); }
    const record = Buffer.alloc(46);
    record.writeUInt32LE(0x02014b50, 0); record.writeUInt16LE(0x031e, 4); record.writeUInt16LE(20, 6); record.writeUInt16LE(flags, 8);
    record.writeUInt16LE(directory ? 0 : 8, 10); record.writeUInt32LE(crc, 16); record.writeUInt32LE(body.length, 20); record.writeUInt32LE(size, 24);
    record.writeUInt16LE(name.length, 28); record.writeUInt32LE((directory ? 0o40755 : 0o100644) * 65536, 38); record.writeUInt32LE(offset, 42);
    parts.push(local, name, body, descriptor);
    central.push(record, name);
    offset += local.length + name.length + body.length + descriptor.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12); end.writeUInt32LE(offset, 16); end.writeUInt16LE(Buffer.byteLength(comment), 20);
  return new Uint8Array(Buffer.concat([...parts, directory, end, Buffer.from(comment)]));
}
function crc32(data) {
  let crc = 0xffffffff;
  for (const byte of data) { crc ^= byte; for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1; }
  return (crc ^ 0xffffffff) >>> 0;
}

test("accepts archives from everyday ZIP tools", async () => {
  const theme = encode({ ...manifest, overrides: { background: "assets/Wood Planks (1).png" } });
  const files = [["theme.json", theme], ["assets/", new Uint8Array()], ["assets/Wood Planks (1).png", pixel]];
  const extras = [["__MACOSX/", new Uint8Array()], ["__MACOSX/._theme.json", pixel], [".DS_Store", pixel]];
  for (const archive of [
    zipFrom(files),
    zipFrom([["MyTheme/", new Uint8Array()], ...files.map(([name, data]) => ["MyTheme/" + name, data])]),
    zipFrom([...files, ...extras], { streamed: true }),
    zipFrom(files, { comment: "made by an archiver" })
  ]) {
    const result = await decode(new Blob([archive]));
    assert.deepEqual([...result.assets.keys()], ["assets/Wood Planks (1).png"]);
  }
});

test("explains why an archive is refused", async () => {
  await assert.rejects(unpackThemeZip(zipFrom([["theme.json", encode(manifest)], ["notes.txt", pixel]])), error =>
    /Error.ArchiveFile/.test(error.message) && error.cause === "notes.txt");
  await assert.rejects(unpackThemeZip(zipFrom([["assets/a.png", pixel]])), /Error.ArchiveManifest/);
  await assert.rejects(unpackThemeZip(zipFrom([["theme.json", encode(manifest)], ["../escape.png", pixel]])), /Error.ArchivePath/);
  await assert.rejects(unpackThemeZip(zipFrom([["One/theme.json", encode(manifest)], ["Two/assets/a.png", pixel]])), /Error.ArchiveFile/);
  await assert.rejects(unpackThemeZip(new Uint8Array(40)), /Error.Archive$/);
});
