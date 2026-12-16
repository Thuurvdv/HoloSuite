import * as T from "three";

// A host owns each URL once. A late load cannot invalidate a replacement entry.
export function images(invalidate: () => void, limit: number) {
  const cache = new Map<string, { image: HTMLImageElement; texture?: T.Texture }>();
  function sync(paths: string[]) {
    const wanted = new Set(paths.filter(Boolean));
    for (const [path, entry] of cache) if (!wanted.has(path)) {
      entry.image.onload = entry.image.onerror = null;
      entry.texture?.dispose();
      cache.delete(path);
    }
    for (const path of wanted) if (!cache.has(path)) {
      const image = new Image();
      const entry: { image: HTMLImageElement; texture?: T.Texture } = { image };
      cache.set(path, entry);
      image.crossOrigin = "anonymous";
      image.onload = () => {
        if (cache.get(path) !== entry) return;
        const scale = Math.min(1, limit / Math.max(image.width, image.height));
        let source: HTMLImageElement | HTMLCanvasElement = image;
        if (scale < 1) {
          source = document.createElement("canvas");
          source.width = Math.max(1, Math.round(image.width * scale));
          source.height = Math.max(1, Math.round(image.height * scale));
          source.getContext("2d")!.drawImage(image, 0, 0, source.width, source.height);
        }
        entry.texture = new T.Texture(source);
        entry.texture.colorSpace = T.SRGBColorSpace;
        entry.texture.needsUpdate = true;
        invalidate();
      };
      image.src = path;
    }
  }
  return { sync, get: (path: string) => cache.get(path)?.texture, dispose: () => sync([]) };
}
