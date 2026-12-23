import assert from "node:assert/strict";
import test from "node:test";
import { JsonImporterParser } from "../src/json-parser.ts";

const parser = new JsonImporterParser();
const parse = json => parser.validate(JSON.stringify(json));

test("actor groups supply action types without turning a damaging save into a weapon", () => {
  const result = parse({
    type: "npc",
    name: "Sample",
    actions: [
      { name: "Roar", actionType: "save", save: { ability: "wis", dc: 13 }, damage: { parts: [["1d6", "psychic"]] } },
      { name: "Bite", actionType: "mwak" }
    ],
    bonusActions: [{ name: "Hide" }],
    reactions: [{ name: "Retreat", activation: { type: "reaction", cost: 1, condition: "When hit" } }]
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.model.actor.items.map(item => [item.name, item.type, item.activation]), [
    ["Roar", "feat", { type: "action", cost: 1 }],
    ["Bite", "weapon", { type: "action", cost: 1 }],
    ["Hide", "feat", { type: "bonus", cost: 1 }],
    ["Retreat", "feat", { type: "reaction", cost: 1, condition: "When hit" }]
  ]);
});

test("invalid embedded items report their position instead of disappearing", () => {
  const result = parse({
    type: "npc",
    name: "Sample",
    actions: [
      { type: "weapon", damage: { parts: [] } },
      { name: "Bite", damage: { parts: [[6, "piercing"]] } }
    ],
    spellcasting: [{ name: "Ray", level: "invalid" }]
  });

  assert.equal(result.valid, false);
  assert.deepEqual(result.messages, [
    "Invalid actions[0]. Expected an item object with a name.",
    "Invalid actions[1].damage.parts. Expected an array of [formula, damage type] pairs.",
    "Invalid spellcasting[0].level. Spell level must be a whole number from 0 to 9."
  ]);
});

test("native Activity data and Midi-QOL metadata survive JSON parsing", () => {
  const id = "sampleActivity01";
  const activities = { [id]: { _id: id, type: "save", midiProperties: { automationOnly: true } } };
  const flags = { "midi-qol": { effectCondition: "true" } };
  const effects = [{ name: "Slowed", transfer: false }];
  const result = parse({ type: "feat", name: "Slow", activities, flags, effects });

  assert.equal(result.valid, true);
  assert.deepEqual(result.model.item.activities, activities);
  assert.deepEqual(result.model.item.flags, flags);
  assert.deepEqual(result.model.item.effects, effects);
});
