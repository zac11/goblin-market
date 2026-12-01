import { test } from "node:test";
import assert from "node:assert/strict";
import { initialState, reduceAction } from "../src/domain.mjs";
import {
  reduceGame,
  heroStats,
  heroLevel,
  saveProgress,
  restoreProgress,
} from "../src/game.mjs";
function buy(ids) {
  let s = initialState();
  s.balance = 200;
  for (const id of ids) s = reduceAction(s, "add_item", { id });
  return reduceAction(s, "buy_items");
}
function finish(s, id, roll = () => 20) {
  s = reduceGame(s, "select_quest", { id });
  for (let step = 0; step < 3; step++) {
    s = reduceGame(
      s,
      "roll_encounter",
      {
        id:
          step === 1 && id === "dragon"
            ? "brave"
            : step === 2 && id === "dragon"
              ? "charm"
              : "brave",
        step,
      },
      roll,
    );
    if (!s.game.quest.waiting) {
      const choices = {
        date: ["charm", "charm", "charm"],
        heist: ["sneak", "sneak", "sneak"],
        forest: ["charm", "sneak", "charm"],
      };
      s = reduceGame(
        s,
        "roll_encounter",
        { id: choices[id]?.[step], step },
        roll,
      );
    }
    s = reduceGame(s, "advance_quest");
  }
  return s;
}
test("purchases become persistent equipment and owned gear changes stats", () => {
  let s = buy(["umbrella", "potion", "potion", "duck", "boots"]);
  assert.equal(s.game.inventory.potion, 2);
  s = reduceGame(s, "equip_gear", { id: "umbrella" });
  assert.equal(heroStats(s.game).bravery, 5);
  for (const id of ["potion", "duck", "boots"])
    s = reduceGame(s, "equip_gear", { id });
  assert.equal(s.game.equipped.length, 3);
  assert.ok(!s.game.equipped.includes("boots"));
  s = reduceGame(s, "equip_gear", { id: "umbrella" });
  assert.equal(heroStats(s.game).bravery, 5);
});
test("unowned gear cannot be equipped", () => {
  assert.deepEqual(
    reduceGame(initialState(), "equip_gear", { id: "hat" }).game.equipped,
    [],
  );
});
test("crafting consumes ingredients, preserves the custom name, and removes depleted equipment", () => {
  let s = buy(["umbrella", "potion"]);
  s = reduceGame(s, "equip_gear", { id: "umbrella" });
  s = reduceGame(s, "craft_relic", {
    id: "ember",
    name: "The Toast-Proof Turnip",
  });
  assert.equal(s.game.inventory.umbrella, undefined);
  assert.equal(s.game.inventory.potion, undefined);
  assert.equal(s.game.inventory.relic_1, 1);
  assert.equal(s.game.created[0].recipeId, "ember");
  assert.equal(s.game.created[0].name, "The Toast-Proof Turnip");
  assert.deepEqual(s.game.equipped, []);
  assert.ok(s.game.badges.includes("alchemist"));
  s = reduceGame(s, "equip_gear", { id: "relic_1" });
  assert.equal(heroStats(s.game).bravery, 7);
});
test("missing ingredients do not produce free relics", () => {
  const s = reduceGame(initialState(), "craft_relic", { id: "ember" });
  assert.equal(s.game.created.length, 0);
  assert.equal(s.game.xp, 0);
});
test("encounters use modifiers and reject stale or repeated rolls", () => {
  let s = reduceGame(initialState(), "select_quest", { id: "dragon" });
  s = reduceGame(s, "roll_encounter", { id: "brave", step: 0 }, () => 8);
  assert.equal(s.game.lastRoll.total, 11);
  assert.equal(s.game.lastRoll.success, true);
  const count = s.game.journal.length;
  s = reduceGame(s, "roll_encounter", { id: "brave", step: 0 }, () => 20);
  assert.equal(s.game.lastRoll.face, 8);
  assert.equal(s.game.journal.length, count);
  s = reduceGame(s, "advance_quest");
  assert.equal(s.game.quest.step, 1);
  s = reduceGame(s, "roll_encounter", { id: "brave", step: 0 }, () => 20);
  assert.equal(s.game.lastRoll, null);
});
test("natural one fails even with strong equipment and natural twenty succeeds", () => {
  let s = buy(["umbrella", "potion", "shield"]);
  for (const id of ["umbrella", "potion", "shield"])
    s = reduceGame(s, "equip_gear", { id });
  s = reduceGame(s, "select_quest", { id: "dragon" });
  s = reduceGame(s, "roll_encounter", { id: "brave", step: 0 }, () => 1);
  assert.equal(s.game.lastRoll.success, false);
  s = reduceGame(s, "advance_quest");
  s = reduceGame(s, "roll_encounter", { id: "brave", step: 1 }, () => 20);
  assert.equal(s.game.lastRoll.success, true);
  assert.ok(s.game.badges.includes("critical"));
});
test("successful quests pay once, including after a replay", () => {
  let s = finish(initialState(), "dragon");
  assert.equal(s.balance, 78);
  assert.equal(s.game.xp, 30);
  assert.equal(s.game.completed.length, 1);
  s = finish(s, "dragon");
  assert.equal(s.balance, 78);
  assert.equal(s.game.xp, 30);
  assert.equal(s.game.quest.reward, 0);
});
test("all four stories have working branches and unlock the map badge", () => {
  let s = initialState();
  for (const id of ["dragon", "date", "heist", "forest"]) s = finish(s, id);
  assert.equal(s.game.completed.length, 4);
  assert.ok(s.game.badges.includes("cartographer"));
  assert.equal(heroLevel(s.game), 4);
});
test("local progress round-trips crafted relics and isolates account keys", () => {
  const data = new Map();
  const storage = {
    getItem: (k) => data.get(k),
    setItem: (k, v) => data.set(k, v),
  };
  let s = buy(["umbrella", "potion"]);
  s = reduceGame(s, "craft_relic", { id: "ember", name: "My Small Miracle" });
  s = reduceGame(s, "equip_gear", { id: "relic_1" });
  saveProgress(s, storage, "account-a");
  const restored = restoreProgress(storage, initialState(), "account-a");
  assert.equal(restored.game.created[0].name, "My Small Miracle");
  assert.equal(heroStats(restored.game).bravery, 7);
  assert.deepEqual(
    restoreProgress(storage, initialState(), "account-b").game.inventory,
    {},
  );
});
test("unavailable or corrupt storage falls back to playable guest state", () => {
  const fallback = initialState();
  assert.equal(restoreProgress(null, fallback), fallback);
  assert.equal(
    restoreProgress({ getItem: () => "{broken" }, fallback),
    fallback,
  );
  assert.equal(saveProgress(fallback, null), false);
});
