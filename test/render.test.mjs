import { test } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
const dom = new JSDOM(
  '<!doctype html><html><body><div id="test-root"></div></body></html>',
  { url: "http://localhost", pretendToBeVisual: true },
);
for (const name of [
  "window",
  "document",
  "HTMLElement",
  "Element",
  "Node",
  "Document",
  "DocumentFragment",
  "customElements",
  "MutationObserver",
  "CustomEvent",
  "Event",
  "MouseEvent",
  "CSSStyleSheet",
  "ShadowRoot",
])
  globalThis[name] = dom.window[name];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.requestAnimationFrame = dom.window.requestAnimationFrame.bind(
  dom.window,
);
globalThis.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(
  dom.window,
);
const { createElement, act } = await import("react");
const { createRoot } = await import("react-dom/client");
const { A2uiSurface } = await import("@a2ui/react");
const { goblinCatalog, componentsFor, dataFor, createProcessor } =
  await import("../.protocol-check.mjs");
const { reduceGame, isGameAction } = await import("../src/game.mjs");
const { initialState, reduceAction } = await import("../src/domain.mjs");
test("official React renderer binds cards, dispatches clicks, updates satchel, and renders date checklist", async () => {
  let state = initialState();
  const actions = [];
  const errors = [];
  const p = createProcessor(
    (a) => {
      actions.push(a);
      state = isGameAction(a.name)
        ? reduceGame(state, a.name, a.context)
        : reduceAction(state, a.name, a.context);
      p.processMessages([
        {
          version: "1.0",
          updateDataModel: {
            surfaceId: "test",
            path: "/",
            value: {
              ...dataFor(state),
              preparation: {
                style: "Thoughtful",
                flowers: false,
                compliment: false,
                escape: false,
              },
            },
          },
        },
      ]);
      if (isGameAction(a.name))
        p.processMessages([
          {
            version: "1.0",
            updateComponents: {
              surfaceId: "test",
              components: componentsFor(state),
            },
          },
        ]);
    },
    (e) => errors.push(e),
  );
  p.processMessages([
    {
      version: "1.0",
      createSurface: {
        surfaceId: "test",
        catalogId: goblinCatalog.id,
        components: componentsFor(state),
        dataModel: {
          ...dataFor(state),
          preparation: {
            style: "Thoughtful",
            flowers: false,
            compliment: false,
            escape: false,
          },
        },
      },
    },
  ]);
  const root = createRoot(document.getElementById("test-root"));
  await act(async () => {
    root.render(
      createElement(A2uiSurface, { surface: p.model.surfacesMap.get("test") }),
    );
  });
  assert.ok(document.body.textContent.includes("Fireproof Umbrella"));
  const add = document.querySelector(
    'button[aria-label="Add Fireproof Umbrella to satchel"]',
  );
  assert.ok(add, "Product add button is rendered");
  await act(async () => add.click());
  assert.equal(actions[0].name, "add_item");
  assert.equal(actions[0].context.id, "umbrella");
  assert.equal(state.cart.umbrella, 1);
  assert.ok(
    document.querySelector(".satchel-line"),
    "A bound satchel line appears after the action",
  );
  assert.equal(document.querySelector(".total").textContent, "Total18gold");
  await act(async () => {
    state = { ...state, mode: "date" };
    p.processMessages([
      {
        version: "1.0",
        updateDataModel: {
          surfaceId: "test",
          path: "/",
          value: {
            ...dataFor(state),
            preparation: {
              style: "Thoughtful",
              flowers: false,
              compliment: false,
              escape: false,
            },
          },
        },
      },
      {
        version: "1.0",
        updateComponents: {
          surfaceId: "test",
          components: componentsFor(state),
        },
      },
    ]);
  });
  assert.ok(document.body.textContent.includes("Fireproof Forget-Me-Nots"));
  const checkbox = document.querySelector(".checklist input");
  assert.ok(checkbox, "Date checklist was added by a component update");
  await act(async () => checkbox.click());
  assert.equal(
    p.model.surfacesMap.get("test").dataModel.get("/preparation/flowers"),
    true,
    "Checkbox uses SDK-generated local setter",
  );
  assert.equal(actions.length, 1, "The local checkbox did not call the agent");
  assert.deepEqual(errors, []);
  const tab = (name) =>
    [...document.querySelectorAll('[role="tab"]')].find((b) =>
      b.textContent.includes(name),
    );
  await act(async () => tab("Quest map").click());
  assert.ok(
    document.querySelector(".world-map"),
    "Quest navigation renders the real A2UI map",
  );
  await act(async () => document.querySelector(".quest-choice").click());
  assert.ok(document.body.textContent.includes("Smoke on the doorstep"));
  await act(async () =>
    document.querySelector(".encounter-choices button").click(),
  );
  assert.ok(
    document.querySelector(".dice-result"),
    "An SDK action resolves the dice encounter",
  );
  assert.ok(state.game.lastRoll.face >= 1 && state.game.lastRoll.face <= 20);
  await act(async () => tab("Adventurer").click());
  await act(async () =>
    [...document.querySelectorAll(".class-cards button")]
      .find((b) => b.textContent.includes("Disaster Bard"))
      .click(),
  );
  await act(async () =>
    [...document.querySelectorAll("button")]
      .find((b) => b.textContent.includes("Make it official"))
      .click(),
  );
  assert.equal(
    state.game.hero.classId,
    "bard",
    "Class selection binds locally and is submitted through the SDK action",
  );
  await act(async () => {
    state = {
      ...state,
      game: {
        ...state.game,
        inventory: { umbrella: 1, potion: 1 },
        view: "workshop",
      },
    };
    p.processMessages([
      {
        version: "1.0",
        updateDataModel: {
          surfaceId: "test",
          path: "/",
          value: { ...dataFor(state), craftName: "The Test Turnip" },
        },
      },
      {
        version: "1.0",
        updateComponents: {
          surfaceId: "test",
          components: componentsFor(state),
        },
      },
    ]);
  });
  const craft = document.querySelector(".recipe-card .realm-button");
  assert.equal(craft.disabled, false);
  await act(async () => craft.click());
  assert.equal(
    state.game.created[0].name,
    "The Test Turnip",
    "A2UI resolves the custom relic name in the crafting action",
  );
  assert.equal(state.game.inventory.relic_1, 1);
  await act(async () => tab("Chronicle").click());
  assert.equal(document.querySelectorAll(".badge-card").length, 6);
  assert.ok(
    document.querySelector(".badge-card.unlocked"),
    "Crafting unlocks a visible achievement",
  );
  assert.deepEqual(errors, []);
  await act(async () => root.unmount());
  p.dispose();
  dom.window.close();
});
