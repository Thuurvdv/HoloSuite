import type { ActorModel, ImportModel, ItemModel } from "./import-model.js";

const ABILITY_KEYS = ["str", "dex", "con", "int", "wis", "cha"];
const SKILL_KEYS = ["acr", "ani", "arc", "ath", "dec", "his", "ins", "itm", "inv", "med", "nat", "prc", "prf", "per", "rel", "slt", "ste", "sur"];
const MOVEMENT_KEYS = ["walk", "fly", "swim", "burrow", "climb"];

function setProperty(target: any, path: string, value: any): void {
  if (value === undefined || value === null || value === "") return;
  foundry.utils.setProperty(target, path, value);
}

function getSystemDocumentTypes(kind: "Actor" | "Item"): string[] {
  const types = game.system?.documentTypes?.[kind];
  return Array.isArray(types) ? types : [];
}

function assertDnd5eReady(): void {
  if (game.system?.id !== "dnd5e") throw new Error("HoloSuite Importer requires the D&D5e system to be active.");
  if (!game.user?.isGM) throw new Error("Only a GM can import actors and items.");
}

function assertTypeAllowed(kind: "Actor" | "Item", type: string): void {
  const configuredTypes = getSystemDocumentTypes(kind);
  if (configuredTypes.length && !configuredTypes.includes(type)) {
    throw new Error(`${kind} type "${type}" is not available in the active D&D5e document configuration.`);
  }
}

function normalizeDescription(value?: string): any {
  if (!value) return undefined;
  return { value, chat: "", unidentified: "" };
}

function normalizePrice(value: any): any {
  if (typeof value === "number") return { value, denomination: "gp" };
  return value;
}

const ACTION_TYPES: Record<string, string> = {
  mwak: "attack", rwak: "attack", msak: "attack", rsak: "attack",
  abil: "check", save: "save", ench: "enchant", summ: "summon", heal: "heal",
  damage: "damage", util: "utility", other: "utility"
};

function normalizeUses(raw: any, recharge: any): any {
  if (!raw && !recharge) return undefined;
  const { value, per, recovery, ...uses } = raw ?? {};
  if (uses.spent === undefined && Number.isFinite(Number(uses.max)) && value != null) {
    uses.spent = Math.max(0, Number(uses.max) - Number(value));
  }
  if (Array.isArray(recovery)) uses.recovery = recovery;
  else if (per && per !== "charges") {
    if (!CONFIG.DND5E.limitedUsePeriods[per]) throw new Error(`Unknown recovery period "${per}".`);
    uses.recovery = [{ period: per, type: recovery ? "formula" : "recoverAll", formula: recovery ?? "" }];
  } else if (recharge?.value) {
    uses.max ??= "1";
    uses.spent ??= recharge.charged === false ? 1 : 0;
    uses.recovery = [{ period: "recharge", type: "recoverAll", formula: String(recharge.value) }];
  }
  return uses;
}

function assignEffectIds(effects: Record<string, any>[] | undefined) {
  return effects?.map(effect => ({ ...effect, _id: effect._id ?? foundry.utils.randomID() }));
}

function normalizeActivities(activities: Record<string, any>, itemName: string) {
  return Object.fromEntries(Object.entries(activities).map(([id, activity]) => {
    if (!/^[a-zA-Z0-9]{16}$/.test(id) || !activity || typeof activity !== "object" || Array.isArray(activity)) {
      throw new Error(`"${itemName}" needs a 16-character Foundry ID and an object for each Activity.`);
    }
    if (!Object.hasOwn(CONFIG.DND5E.activityTypes, activity.type)) {
      throw new Error(`"${itemName}" has an unsupported Activity type "${activity.type}".`);
    }
    if (activity._id !== undefined && activity._id !== id) {
      throw new Error(`"${itemName}" has an Activity whose key and _id differ.`);
    }
    return [id, { ...activity, _id: id }];
  }));
}

function createActivity(source: any, type: string, options?: { offset?: number; versatile?: boolean }) {
  const activityClass = CONFIG.DND5E.activityTypes[type]?.documentClass;
  if (!activityClass?.createInitialActivity) throw new Error(`D&D5e Activity type "${type}" is unavailable.`);
  activityClass.createInitialActivity(source, options);
  return Object.values(source.system.activities).at(-1) as Record<string, any>;
}

function addGeneratedActivities(item: ItemModel, system: any, effects: Record<string, any>[]) {
  if (Object.keys(system.activities ?? {}).length) {
    system.activities = normalizeActivities(system.activities, item.name);
    return;
  }

  const source = { type: item.type, system: foundry.utils.deepClone(system), effects };
  const data = source.system;
  const isMeleeWeapon = CONFIG.DND5E.weaponTypeMap[data.type?.value] !== "ranged";
  const actionType = data.actionType || (item.type === "weapon" ? (isMeleeWeapon ? "mwak" : "rwak") : "");
  if (actionType && !Object.hasOwn(ACTION_TYPES, actionType)) {
    throw new Error(`"${item.name}" has an unsupported actionType "${actionType}".`);
  }
  data.actionType = actionType;
  if (data.activation?.value != null) data.activation.cost = data.activation.value;
  if (item.type === "weapon") data.activation ??= { type: "action", cost: 1 };
  const save = data.save;
  const saveAbilities = Array.isArray(save?.ability) ? save.ability : save?.ability ? [save.ability] : [];
  if (saveAbilities.some(ability => !Object.hasOwn(CONFIG.DND5E.abilities, ability))) {
    throw new Error(`"${item.name}" has an unknown saving throw ability.`);
  }
  if ((actionType === "save" || save) && !saveAbilities.length) {
    throw new Error(`"${item.name}" needs at least one saving throw ability.`);
  }

  const needsActivity = actionType || save || data.damage?.parts?.length || data.activation?.type || data.uses?.max ||
    data.consume || data.formula || effects.some(effect => effect.transfer === false) || item.type === "spell" ||
    item.type === "consumable";
  if (!needsActivity) return;
  const type = ACTION_TYPES[actionType] ?? (save ? "save" : data.damage?.parts?.length ? "damage" : "utility");
  const activity = createActivity(source, type);
  if (item.type !== "spell") {
    if (data.target?.affects || data.target?.template) {
      activity.target = foundry.utils.mergeObject(activity.target, data.target, { inplace: false });
    }
    if (data.range?.special) activity.range.special = data.range.special;
    if (data.duration?.special) activity.duration.special = data.duration.special;
  }
  if (item.type === "consumable" && !data.uses?.max && !data.consume && data.type?.value !== "ammo") {
    activity.consumption.targets = [{ type: "itemUses", target: "", value: "1" }];
  }
  const saveActivity = type === "save" ? activity : save ? createActivity(source, "save", { offset: 1 }) : null;
  if (saveActivity) {
    saveActivity.save.ability = saveAbilities;
    if (save.dc == null && !save.scaling && item.type === "spell") saveActivity.save.dc.calculation = "spellcasting";
    if (save.onSave !== undefined) {
      if (!["none", "half", "full"].includes(save.onSave)) throw new Error(`"${item.name}" has an invalid save.onSave.`);
      saveActivity.damage.onSave = save.onSave;
    }
  }
  if (saveActivity && saveActivity !== activity) {
    // The linked save resolves its own consequences. The attack consumes resources and deals its own damage.
    saveActivity.damage.parts = (save.damage?.parts ?? []).map(part =>
      CONFIG.DND5E.activityTypes.save.documentClass.transformDamagePartData(source, part));
    saveActivity.consumption = { targets: [], spellSlot: false };
    activity.effects = [];
    if (type === "attack" && game.modules.get("midi-qol")?.active) {
      activity.otherActivityId = saveActivity._id;
      saveActivity.midiProperties = { automationOnly: true };
    }
  }
  if (item.type !== "weapon" && typeof data.damage?.versatile === "string" && data.damage.versatile) {
    createActivity(source, "damage", { offset: 2, versatile: true });
  }
  if (type !== "utility" && data.formula) createActivity(source, "utility", { offset: 3 });

  system.activities = data.activities;
}

function buildActorSystem(actor: ActorModel): any {
  const system: any = {};
  const details = actor.details ?? {};
  const attributes = actor.attributes ?? {};

  setProperty(system, "details.alignment", details.alignment);
  setProperty(system, "details.type.value", details.creatureType ?? details.type);
  setProperty(system, "details.type.subtype", details.subtype);
  setProperty(system, "details.cr", details.cr);
  setProperty(system, "traits.size", details.size);

  setProperty(system, "attributes.ac.flat", attributes.ac);
  if (attributes.ac !== undefined) setProperty(system, "attributes.ac.calc", "flat");
  setProperty(system, "attributes.hp.value", attributes.hp);
  setProperty(system, "attributes.hp.max", attributes.hp);
  setProperty(system, "attributes.hp.temp", attributes.tempHp);
  setProperty(system, "attributes.spellcasting", attributes.spellcasting);

  for (const key of MOVEMENT_KEYS) {
    setProperty(system, `attributes.movement.${key}`, attributes.speed?.[key]);
  }

  for (const ability of ABILITY_KEYS) {
    setProperty(system, `abilities.${ability}.value`, actor.abilities?.[ability]);
  }

  for (const skill of SKILL_KEYS) {
    const value = actor.skills?.[skill];
    if (typeof value === "number") setProperty(system, `skills.${skill}.value`, value);
    else if (value && typeof value === "object") {
      setProperty(system, `skills.${skill}.value`, value.value ?? value.proficient);
      setProperty(system, `skills.${skill}.ability`, value.ability);
      setProperty(system, `skills.${skill}.bonuses.check`, value.bonus);
    }
  }

  if (actor.languages?.length) setProperty(system, "traits.languages.value", actor.languages);
  if (actor.senses) {
    for (const [key, value] of Object.entries(actor.senses)) setProperty(system, `attributes.senses.${key}`, value);
  }
  if (actor.system) foundry.utils.mergeObject(system, actor.system, { inplace: true });

  return system;
}

function buildItemSystem(item: ItemModel): any {
  const system: any = {};
  const raw = item.raw ?? {};
  setProperty(system, "description", normalizeDescription(item.description));
  if (item.source) setProperty(system, "source.custom", item.source);
  setProperty(system, "quantity", item.quantity);
  setProperty(system, "weight.value", item.weight);
  setProperty(system, "price", normalizePrice(item.price));
  setProperty(system, "rarity", item.rarity);
  setProperty(system, "equipped", item.equipped);
  if (item.proficient !== undefined) setProperty(system, "proficient", Number(item.proficient));
  setProperty(system, "type.value", item.weaponType ?? item.consumableType ?? raw.typeValue);
  setProperty(system, "armor", item.armor);

  setProperty(system, "activation", item.activation);
  setProperty(system, "target", item.target);
  setProperty(system, "range", item.range);
  setProperty(system, "duration", item.duration);
  setProperty(system, "uses", item.uses);
  setProperty(system, "activities", item.activities);
  setProperty(system, "damage", item.damage);
  if (item.attackBonus !== undefined) setProperty(system, "attack.bonus", String(item.attackBonus));
  setProperty(system, "attack.flat", raw.flatAttack);
  setProperty(system, "ability", raw.ability);
  setProperty(system, "actionType", item.actionType);
  setProperty(system, "save", item.save);
  setProperty(system, "consume", raw.consume);
  setProperty(system, "recharge", raw.recharge);
  setProperty(system, "formula", raw.formula);

  setProperty(system, "level", item.level);
  setProperty(system, "school", item.school);
  setProperty(system, "preparation", item.preparation);

  setProperty(system, "properties", item.properties);
  if (item.system) foundry.utils.mergeObject(system, item.system, { inplace: true });
  if (system.properties && !Array.isArray(system.properties)) {
    system.properties = Object.keys(system.properties).filter(key => system.properties[key]);
  }
  if (system.activation?.value != null && system.activation.cost == null) {
    system.activation.cost = system.activation.value;
  }

  return system;
}

function buildItemData(item: ItemModel): any {
  assertTypeAllowed("Item", item.type);
  const effects = assignEffectIds(item.effects) ?? [];
  const system = buildItemSystem(item);
  const uses = normalizeUses(system.uses, system.recharge);
  if (uses) system.uses = uses;
  delete system.recharge;
  addGeneratedActivities(item, system, effects);
  return {
    name: item.name,
    type: item.type,
    img: item.img,
    effects,
    flags: item.flags,
    system
  };
}

function buildActorData(actor: ActorModel): any {
  assertTypeAllowed("Actor", actor.type);
  return {
    name: actor.name,
    type: actor.type,
    img: actor.img,
    system: buildActorSystem(actor),
    effects: assignEffectIds(actor.effects),
    flags: actor.flags,
    items: actor.items.map(buildItemData)
  };
}

export class Dnd5eImporterBuilder {
  private static updatingActors = new Set<string>();

  validate(model: ImportModel, target?: any): any {
    assertDnd5eReady();
    if (target && (model.kind !== "actor" || model.actor?.type !== target.type)) {
      throw new Error(`The update target requires "${target.type}" actor JSON.`);
    }
    const isActor = model.kind === "actor";
    try {
      const data = isActor ? buildActorData(model.actor!) : buildItemData(model.item!);
      const DocumentClass = isActor ? foundry.documents.Actor.implementation : foundry.documents.Item.implementation;
      new DocumentClass(foundry.utils.deepClone(data), { strict: true });
      return data;
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`Invalid D&D5e data. ${detail}`);
    }
  }

  async create(model: ImportModel): Promise<any> {
    const data = this.validate(model);
    const DocumentClass = model.kind === "actor" ? foundry.documents.Actor.implementation : foundry.documents.Item.implementation;
    const document = await DocumentClass.create(data, { renderSheet: true, keepEmbeddedIds: true });
    if (!document) throw new Error("Foundry canceled the import.");
    return document;
  }

  async updateActor(actor: any, model: ImportModel, { replaceItems = false } = {}): Promise<any> {
    const data = this.validate(model, actor);
    // Resolve the target again in case it was removed while the importer was open.
    const target = await foundry.utils.fromUuid(actor.uuid);
    if (!target?.isOwner || target.pack) throw new Error("The selected actor is no longer an editable world actor or token.");
    if (replaceItems && target.isToken) throw new Error("Replace items on a world actor or linked token.");
    if (Dnd5eImporterBuilder.updatingActors.has(target.uuid)) {
      throw new Error("An import is already updating this actor.");
    }
    Dnd5eImporterBuilder.updatingActors.add(target.uuid);
    try {
      await this.applyActorUpdate(target, data, replaceItems);
      return target;
    } finally {
      Dnd5eImporterBuilder.updatingActors.delete(target.uuid);
    }
  }

  private async applyActorUpdate(actor: any, data: any, replaceItems: boolean) {
    const itemKey = (item: any) => JSON.stringify([item.type, item.name.trim().toLowerCase()]);
    const existing = new Set(actor.items.map(itemKey));
    const items = (replaceItems ? data.items : data.items.filter(item => !existing.has(itemKey(item))))
      .map(item => ({ ...item, _id: foundry.utils.randomID() }));
    const update: Record<string, any> = {};
    if (Object.keys(data.system).length) update.system = data.system;
    if (data.flags) update.flags = data.flags;
    // Commit actor and item changes in a single update. Passing only new embedded IDs appends them.
    if (replaceItems) update.items = foundry.data.operators.ForcedReplacement.create(items);
    else if (items.length) update.items = items;
    if (!Object.keys(update).length || !Object.keys(actor.updateSource(foundry.utils.deepClone(update), { dryRun: true })).length) return;
    const updated = await actor.update(update);
    if (!updated) throw new Error("Foundry canceled the actor update.");
  }
}
