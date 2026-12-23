import type { ActorImportType, ActorModel, ImportModel, ImportType, ItemImportType, ItemModel, ValidationResult } from "./import-model.js";

const ACTOR_TYPES = new Set<ActorImportType>(["npc", "character"]);
const ITEM_TYPES = new Set<ItemImportType>(["weapon", "equipment", "consumable", "feat", "spell"]);
const ABILITY_KEYS = ["str", "dex", "con", "int", "wis", "cha"];
const SPEED_KEYS = new Set(["walk", "fly", "swim", "burrow", "climb"]);
const ACTOR_ITEM_GROUPS = ["traits", "actions", "bonusActions", "reactions", "legendaryActions", "spellcasting"];
const SIZE_ALIASES: Record<string, string> = {
  tiny: "tiny",
  small: "sm",
  sm: "sm",
  medium: "med",
  med: "med",
  large: "lg",
  lg: "lg",
  huge: "huge",
  gargantuan: "grg",
  grg: "grg"
};
const CR_FRACTIONS: Record<string, number> = {
  "1/8": 0.125,
  "1/4": 0.25,
  "1/2": 0.5
};

function isObject(value: any): value is Record<string, any> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function asString(value: any): string {
  return typeof value === "string" ? value.trim() : "";
}

function asNumber(value: any): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) return Number(value);
  return undefined;
}

function validateRequiredObject(root: any, messages: string[]): root is Record<string, any> {
  if (!isObject(root)) {
    messages.push("Root value must be a JSON object.");
    return false;
  }
  if (!asString(root.type)) messages.push("Missing required property: type.");
  if (!asString(root.name)) messages.push("Missing required property: name.");
  return messages.length === 0;
}

function validateType(type: string, messages: string[]): type is ImportType {
  if (ACTOR_TYPES.has(type as ActorImportType) || ITEM_TYPES.has(type as ItemImportType)) return true;
  messages.push(`Unknown type "${type}". Supported types: npc, character, weapon, equipment, consumable, feat, spell.`);
  return false;
}

function validateCr(value: any, messages: string[]): void {
  if (value === undefined || value === null || value === "") return;
  const numberValue = asNumber(value);
  if (numberValue !== undefined && numberValue >= 0 && numberValue <= 30) return;
  if (typeof value === "string" && CR_FRACTIONS[value.trim()] !== undefined) return;
  messages.push("Invalid details.cr. Use a number from 0 to 30 or one of 1/8, 1/4, 1/2.");
}

function normalizeCr(value: any): any {
  if (typeof value === "string" && CR_FRACTIONS[value.trim()] !== undefined) return CR_FRACTIONS[value.trim()];
  return value;
}

function normalizeSize(value: any): string | undefined {
  const key = asString(value).toLowerCase();
  return key ? SIZE_ALIASES[key] : undefined;
}

function validateSize(value: any, messages: string[]): void {
  if (value === undefined || value === null || value === "") return;
  if (normalizeSize(value)) return;
  messages.push("Invalid details.size. Use tiny, small, medium, large, huge, or gargantuan.");
}

function validateAbilities(value: any, messages: string[]): void {
  if (value === undefined) return;
  if (!isObject(value)) {
    messages.push("Invalid abilities. Expected an object with str, dex, con, int, wis, cha scores.");
    return;
  }
  for (const ability of ABILITY_KEYS) {
    if (value[ability] === undefined) continue;
    const score = asNumber(value[ability]);
    if (score === undefined || score < 1 || score > 30 || !Number.isInteger(score)) {
      messages.push(`Invalid abilities.${ability}. Ability scores must be whole numbers from 1 to 30.`);
    }
  }
}

function validateSpeed(value: any, messages: string[]): void {
  if (value === undefined) return;
  if (!isObject(value)) {
    messages.push("Invalid attributes.speed. Expected an object such as { \"walk\": 30 }.");
    return;
  }
  for (const [key, raw] of Object.entries(value)) {
    if (!SPEED_KEYS.has(key)) {
      messages.push(`Invalid attributes.speed.${key}. Supported movement keys: walk, fly, swim, burrow, climb.`);
      continue;
    }
    const speed = asNumber(raw);
    if (speed === undefined || speed < 0) messages.push(`Invalid attributes.speed.${key}. Speed must be a non-negative number.`);
  }
}

function validateActor(root: Record<string, any>, messages: string[]): void {
  if (root.details?.cr !== undefined) validateCr(root.details.cr, messages);
  if (root.details?.size !== undefined) validateSize(root.details.size, messages);
  validateAbilities(root.abilities, messages);
  validateSpeed(root.attributes?.speed, messages);
  for (const group of ACTOR_ITEM_GROUPS) {
    const entries = root[group];
    if (entries === undefined) continue;
    if (!Array.isArray(entries)) {
      messages.push(`Invalid ${group}. Expected an array.`);
      continue;
    }
    for (const [index, entry] of entries.entries()) {
      const path = `${group}[${index}]`;
      if (!isObject(entry) || !asString(entry.name)) {
        messages.push(`Invalid ${path}. Expected an item object with a name.`);
        continue;
      }
      const type = entry.type ?? inferActionItemType(entry, "feat", group);
      if (!ITEM_TYPES.has(type)) messages.push(`Invalid ${path}.type: "${type}".`);
      validateItem(entry, messages, path, type);
    }
  }
  validateDocumentFields(root, messages, "actor");
}

function validateDocumentFields(root: Record<string, any>, messages: string[], path: string) {
  for (const field of ["system", "flags"]) {
    if (root[field] !== undefined && !isObject(root[field])) messages.push(`Invalid ${path}.${field}. Expected an object.`);
  }
  if (root.effects !== undefined && (!Array.isArray(root.effects) || !root.effects.every(isObject))) {
    messages.push(`Invalid ${path}.effects. Expected an array of Active Effect objects.`);
  }
}

function validateDamageParts(parts: unknown, messages: string[], path: string) {
  if (parts === undefined) return;
  if (!Array.isArray(parts) || !parts.every(part =>
    Array.isArray(part) && part.length === 2 && asString(part[0]) && typeof part[1] === "string")) {
    messages.push(`Invalid ${path}. Expected an array of [formula, damage type] pairs.`);
  }
}

function validateItem(root: Record<string, any>, messages: string[], path = "item", type = asString(root.type)): void {
  validateDocumentFields(root, messages, path);
  for (const field of ["activation", "range", "duration", "target", "uses", "activities", "damage", "save", "consume", "recharge"]) {
    if (root[field] !== undefined && !isObject(root[field])) messages.push(`Invalid ${path}.${field}. Expected an object.`);
  }
  validateDamageParts(root.damage?.parts, messages, `${path}.damage.parts`);
  validateDamageParts(root.save?.damage?.parts, messages, `${path}.save.damage.parts`);
  if (root.attackBonus !== undefined && asNumber(root.attackBonus) === undefined && !asString(root.attackBonus)) {
    messages.push(`Invalid ${path}.attackBonus. Expected a number or roll formula.`);
  }
  if (type === "spell") {
    const rawLevel = root.level ?? root.details?.level;
    const level = asNumber(rawLevel);
    if (rawLevel !== undefined && (level === undefined || !Number.isInteger(level) || level < 0 || level > 9)) {
      messages.push(`Invalid ${path}.level. Spell level must be a whole number from 0 to 9.`);
    }
  }
}

function inferActionItemType(entry: Record<string, any>, fallbackType: ItemImportType, group: string): ItemImportType {
  if (group === "spellcasting") return "spell";
  if (entry.weaponType || entry.actionType === "mwak" || entry.actionType === "rwak") return "weapon";
  return fallbackType;
}

function normalizeItem(root: Record<string, any>, forcedType?: ItemImportType): ItemModel {
  const type = forcedType ?? asString(root.type) as ItemImportType;
  return {
    type,
    name: asString(root.name),
    img: asString(root.img) || undefined,
    description: asString(root.description ?? root.details?.description) || undefined,
    source: asString(root.source ?? root.details?.source) || undefined,
    activation: isObject(root.activation) ? root.activation : undefined,
    target: isObject(root.target) ? root.target : undefined,
    range: isObject(root.range) ? root.range : undefined,
    duration: isObject(root.duration) ? root.duration : undefined,
    uses: isObject(root.uses) ? root.uses : undefined,
    activities: isObject(root.activities) ? root.activities : undefined,
    damage: root.damage,
    attackBonus: root.attackBonus,
    actionType: asString(root.actionType) || undefined,
    properties: Array.isArray(root.properties) ? root.properties.map(String) : undefined,
    equipped: typeof root.equipped === "boolean" ? root.equipped : undefined,
    proficient: typeof root.proficient === "boolean" ? root.proficient : undefined,
    quantity: asNumber(root.quantity),
    weight: asNumber(root.weight),
    price: root.price,
    rarity: asString(root.rarity) || undefined,
    armor: isObject(root.armor) ? root.armor : undefined,
    weaponType: asString(root.weaponType) || undefined,
    consumableType: asString(root.consumableType) || undefined,
    level: asNumber(root.level ?? root.details?.level),
    school: asString(root.school ?? root.details?.school) || undefined,
    preparation: isObject(root.preparation) ? root.preparation : undefined,
    save: isObject(root.save) ? root.save : undefined,
    system: isObject(root.system) ? root.system : undefined,
    effects: root.effects,
    flags: root.flags,
    raw: root
  };
}

function normalizeActor(root: Record<string, any>, type: ActorImportType): ActorModel {
  const items: ItemModel[] = [];
  const groupActivation: Record<string, string> = {
    actions: "action", bonusActions: "bonus", reactions: "reaction", legendaryActions: "legendary"
  };
  for (const group of ACTOR_ITEM_GROUPS) {
    for (const entry of root[group] ?? []) {
      const type = entry.type ?? inferActionItemType(entry, "feat", group);
      const activation = groupActivation[group] && { type: groupActivation[group], cost: 1 };
      items.push(normalizeItem({ ...entry, activation: entry.activation ?? (activation || undefined) }, type));
    }
  }

  const details = isObject(root.details) ? { ...root.details } : undefined;
  if (details?.size !== undefined) details.size = normalizeSize(details.size);
  if (details?.cr !== undefined) details.cr = normalizeCr(details.cr);

  return {
    type,
    name: asString(root.name),
    img: asString(root.img) || undefined,
    details,
    attributes: isObject(root.attributes) ? root.attributes : undefined,
    abilities: isObject(root.abilities) ? Object.fromEntries(Object.entries(root.abilities).map(([key, value]) => [key, asNumber(value) ?? value])) as Record<string, number> : undefined,
    skills: isObject(root.skills) ? root.skills : undefined,
    senses: isObject(root.senses) ? root.senses : undefined,
    languages: Array.isArray(root.languages) ? root.languages.map(String) : undefined,
    system: root.system,
    effects: root.effects,
    flags: root.flags,
    items
  };
}

export class JsonImporterParser {
  validate(text: string): ValidationResult {
    const messages: string[] = [];
    let root: any;
    try {
      root = JSON.parse(text);
    } catch (error: any) {
      return { valid: false, messages: [`Invalid JSON: ${error?.message ?? "Unable to parse input."}`] };
    }

    if (!validateRequiredObject(root, messages)) return { valid: false, messages };
    const type = asString(root.type);
    if (!validateType(type, messages)) return { valid: false, messages };

    if (ACTOR_TYPES.has(type as ActorImportType)) validateActor(root, messages);
    else validateItem(root, messages);
    if (messages.length) return { valid: false, messages };

    const model: ImportModel = ACTOR_TYPES.has(type as ActorImportType)
      ? { kind: "actor", sourceType: type as ActorImportType, actor: normalizeActor(root, type as ActorImportType) }
      : { kind: "item", sourceType: type as ItemImportType, item: normalizeItem(root) };
    return { valid: true, messages: ["Valid JSON"], model };
  }
}
