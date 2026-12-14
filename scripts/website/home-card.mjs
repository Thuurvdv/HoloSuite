import { escapeHtml, moduleIcon, webUrl } from "./html.mjs";

const assetPath = "assets/featured-modules/";
const variants = new Set(["navigation", "industrial", "scanner", "surveillance", "contracts", "organic"]);

export function featuredModuleCard(module) {
  const { id, name, tier, featured, genres, image, imageAlt, icon, pitch, compatibility, packageUrl } = module;
  const variant = variants.has(featured.variant) ? featured.variant : "industrial";
  const label = tier === "premium" ? "Premium" : "Free";
  const resource = tier === "premium" ? "/premium/" : packageUrl;
  return `<article class="featured-card featured-card--${variant} featured-card--${tier}" id="module-${id}" data-tier="${tier}" data-genres="${genres.join(" ")}">
    <div class="featured-card__frame" aria-hidden="true"></div>
    <a class="featured-card__link" href="/modules/${id}/" aria-labelledby="featured-title-${id}">
      <div class="featured-card__heading">
        ${moduleIcon(icon)}
        <div><h3 id="featured-title-${id}">${escapeHtml(name)}</h3></div>
      </div>
      <div class="featured-card__preview"><img src="${webUrl(image)}" alt="${escapeHtml(imageAlt)}" width="800" height="500" loading="lazy"></div>
      <p class="featured-card__description">${escapeHtml(pitch)}</p>
      <div class="featured-card__footer">
        <span class="featured-card__cta">View module <span class="featured-card__arrow" aria-hidden="true">↗</span></span>
        <span class="featured-card__stickers"><span class="module-sticker module-sticker--${tier}"><img src="${assetPath}badge-${tier}.svg" alt="${label}" width="160" height="60"></span></span>
      </div>
    </a>
    <div class="featured-card__resources">
      <span>${escapeHtml(compatibility)}</span>
      <a href="${webUrl(resource)}">${tier === "premium" ? "Premium access" : "Foundry package"} <span aria-hidden="true">↗</span></a>
    </div>
  </article>`;
}
