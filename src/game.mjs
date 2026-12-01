export const CLASSES = [
  {
    id: "knight",
    name: "Reluctant Knight",
    title: "Brave-ish by profession",
    desc: "Excellent at surviving the consequences of a terrible plan.",
    stats: { bravery: 3, charm: 0, stealth: 1 },
    icon: "shield",
  },
  {
    id: "bard",
    name: "Disaster Bard",
    title: "Weaponized small talk",
    desc: "Can turn a dragon encounter into a very complicated dinner.",
    stats: { bravery: 0, charm: 3, stealth: 1 },
    icon: "music",
  },
  {
    id: "alchemist",
    name: "Pocket Alchemist",
    title: "Probably not explosive",
    desc: "A little ingenuity. A suspicious number of glowing bottles.",
    stats: { bravery: 1, charm: 1, stealth: 2 },
    icon: "flask",
  },
];
export const GEAR_BONUSES = {
  umbrella: { bravery: 2 },
  boots: { stealth: 2 },
  potion: { bravery: 2 },
  duck: { charm: 2 },
  shield: { bravery: 2 },
  scroll: { stealth: 2 },
  flowers: { charm: 2 },
  chocolates: { charm: 2 },
  bow: { charm: 2 },
  hat: { stealth: 3 },
  tea: { charm: 1, bravery: 1 },
  lantern: { stealth: 1, bravery: 1 },
};
const choice = (id, label, stat, dc, win, lose) => ({
  id,
  label,
  stat,
  dc,
  win,
  lose,
});
export const QUESTS = [
  {
    id: "dragon",
    mode: "battle",
    name: "The dragon with a toothache",
    location: "Emberpeak",
    subtitle: "A heroic misunderstanding",
    reward: 28,
    color: "ember",
    x: 76,
    y: 29,
    icon: "flame",
    scenes: [
      {
        title: "Smoke on the doorstep",
        text: "A dragon blocks the bridge. Its terrifying roar sounds suspiciously like “ow.” How do you get closer?",
        choices: [
          choice(
            "brave",
            "Raise your umbrella and approach",
            "bravery",
            11,
            "The dragon notices your courage. And your excellent umbrella.",
            "You flinch. The dragon offers you a smaller, less terrifying roar.",
          ),
          choice(
            "charm",
            "Offer your most reassuring compliment",
            "charm",
            12,
            "“Lovely scales.” The dragon immediately relaxes.",
            "The dragon suspects you are selling something. Technically, you were.",
          ),
        ],
      },
      {
        title: "A rather large molar",
        text: "A jewel is wedged in a fang. The dragon trusts you just enough to open its mouth.",
        choices: [
          choice(
            "brave",
            "Pull the jewel with both hands",
            "bravery",
            12,
            "Out pops a ruby. In comes the dragon’s enormous gratitude.",
            "You lose your grip. Your dignity makes an early departure.",
          ),
          choice(
            "sneak",
            "Find a clever angle",
            "stealth",
            10,
            "One careful twist and the jewel tumbles free.",
            "The angle is clever. The execution needs a little practice.",
          ),
        ],
      },
      {
        title: "The gratitude problem",
        text: "A happy dragon wants to hug you. This is a much more dangerous problem.",
        choices: [
          choice(
            "charm",
            "Negotiate a friendly handshake",
            "charm",
            11,
            "A handshake! The bridge is open, and your ribs remain intact.",
            "You receive a very enthusiastic, slightly singeing hug.",
          ),
          choice(
            "sneak",
            "Bow gracefully from a safe distance",
            "stealth",
            11,
            "A perfect diplomatic bow. From forty sensible paces away.",
            "You trip into the bow. The dragon applauds the performance.",
          ),
        ],
      },
    ],
  },
  {
    id: "date",
    mode: "date",
    name: "Dinner with a dragon",
    location: "Moonlit Lookout",
    subtitle: "High stakes. Higher temperatures.",
    reward: 24,
    color: "rose",
    x: 65,
    y: 72,
    icon: "heart",
    scenes: [
      {
        title: "An unforgettable entrance",
        text: "Your date waits beside a table set for two. One chair is the size of a cottage.",
        choices: [
          choice(
            "charm",
            "Present a thoughtful gift",
            "charm",
            10,
            "The dragon blushes. The candles light themselves.",
            "The gift is lovely. Your opening line is a minor catastrophe.",
          ),
          choice(
            "brave",
            "Give an honest, slightly shaky hello",
            "bravery",
            11,
            "Your honesty is charming. A surprisingly good beginning.",
            "Your voice cracks. Luckily, the dragon thinks it is a mating call.",
          ),
        ],
      },
      {
        title: "Conversation gets heated",
        text: "The dragon asks what you think of its hoard. There are seventeen thousand spoons.",
        choices: [
          choice(
            "charm",
            "Ask about the story behind each spoon",
            "charm",
            12,
            "Nobody has ever asked. You have just made this dragon’s decade.",
            "You learn more about spoons than any mortal should.",
          ),
          choice(
            "sneak",
            "Spot the most interesting treasure",
            "stealth",
            11,
            "You notice a tiny handmade bowl. It belonged to the dragon’s grandmother.",
            "You point at a rock. It is, unfortunately, just a rock.",
          ),
        ],
      },
      {
        title: "The goodbye",
        text: "Stars drift overhead. Your date asks if you would like to do this again.",
        choices: [
          choice(
            "charm",
            "Suggest a picnic, somewhere fireproof",
            "charm",
            11,
            "A second date! Grimble is already planning your next shopping list.",
            "Your joke lands a little awkwardly. There is still hope.",
          ),
          choice(
            "brave",
            "Say exactly how you feel",
            "bravery",
            10,
            "Sometimes a little courage is all the magic you need.",
            "You say “spoons.” It is going to be a very memorable evening.",
          ),
        ],
      },
    ],
  },
  {
    id: "heist",
    mode: "stealth",
    name: "The midnight mushroom heist",
    location: "Whispering Woods",
    subtitle: "Steal back the village’s moonlight",
    reward: 30,
    color: "indigo",
    x: 25,
    y: 66,
    icon: "moon",
    scenes: [
      {
        title: "The gatekeeper snores",
        text: "A giant snail guards the mushroom vault. It is asleep, very slowly.",
        choices: [
          choice(
            "sneak",
            "Tiptoe past the shell",
            "stealth",
            10,
            "You pass unnoticed. The snail dreams of slightly faster things.",
            "A twig cracks. The snail begins a three-hour investigation.",
          ),
          choice(
            "charm",
            "Tell a soothing bedtime story",
            "charm",
            12,
            "The snail settles in for a sequel. You slip away.",
            "The snail is an exacting literary critic.",
          ),
        ],
      },
      {
        title: "A room of glowing buttons",
        text: "Moonlight is trapped in a glass jar. Every mushroom nearby appears to be an alarm.",
        choices: [
          choice(
            "sneak",
            "Follow the pattern in the spores",
            "stealth",
            12,
            "A hidden path lights up. The jar is within reach.",
            "You sneeze. Three mushrooms begin a barbershop alarm.",
          ),
          choice(
            "brave",
            "Take one decisive leap",
            "bravery",
            13,
            "A magnificent leap. Nobody will believe this story.",
            "It is more of a stumble. An impressively committed stumble.",
          ),
        ],
      },
      {
        title: "One last quiet exit",
        text: "The forest wakes. The jar begins to hum your name.",
        choices: [
          choice(
            "sneak",
            "Disappear between the trees",
            "stealth",
            11,
            "Moonlight returns to the village. Nobody sees its mysterious hero.",
            "You get home. The entire forest knows your name now.",
          ),
          choice(
            "charm",
            "Convince the mushrooms to sing along",
            "charm",
            12,
            "A beautiful chorus distracts everyone from your departure.",
            "You escape accompanied by a very judgmental mushroom choir.",
          ),
        ],
      },
    ],
  },
  {
    id: "forest",
    mode: "rain",
    name: "A lantern for a lost star",
    location: "Mosslight Grove",
    subtitle: "A small, unexpectedly lovely adventure",
    reward: 20,
    color: "moss",
    x: 25,
    y: 24,
    icon: "star",
    scenes: [
      {
        title: "A little light in the rain",
        text: "A fallen star is shivering beneath a leaf. Its light is almost out.",
        choices: [
          choice(
            "charm",
            "Offer a warm cup of tea",
            "charm",
            9,
            "The star glows a little brighter. It takes tiny, grateful sips.",
            "The tea is too strong. The star shines an alarming shade of green.",
          ),
          choice(
            "brave",
            "Make a shelter with your umbrella",
            "bravery",
            10,
            "A little kindness is remarkably weatherproof.",
            "The umbrella flips inside out. You share a damp laugh.",
          ),
        ],
      },
      {
        title: "Across the foxglove bridge",
        text: "You must carry the star to the tallest tree. The bridge is mostly flowers.",
        choices: [
          choice(
            "sneak",
            "Find the surest stepping stones",
            "stealth",
            10,
            "The path is quiet, soft, and just sturdy enough.",
            "Your shoes collect an entire botanical garden.",
          ),
          choice(
            "brave",
            "Trust the bridge and keep walking",
            "bravery",
            11,
            "The flowers hold. Sometimes the world is kinder than it looks.",
            "You wobble. The star cheers you on anyway.",
          ),
        ],
      },
      {
        title: "Home is overhead",
        text: "The star needs one last bit of encouragement to find its way back to the sky.",
        choices: [
          choice(
            "charm",
            "Tell it why the sky needs its light",
            "charm",
            10,
            "Up it goes, leaving a new constellation shaped like your umbrella.",
            "The star takes a little longer. Saying goodbye is difficult.",
          ),
          choice(
            "brave",
            "Give it a very gentle heroic throw",
            "bravery",
            11,
            "A perfect arc. Somewhere, the night becomes a little less lonely.",
            "The first throw lands in a shrub. The second is much better.",
          ),
        ],
      },
    ],
  },
];
export const RECIPES = [
  {
    id: "ember",
    name: "Emberward Charm",
    desc: "A pocket-sized promise to keep your eyebrows.",
    ingredients: { umbrella: 1, potion: 1 },
    stats: { bravery: 4, charm: 1 },
    art: "potion",
    color: "sand",
  },
  {
    id: "shadow",
    name: "Lantern of Borrowed Shadows",
    desc: "Bright ideas. Exceptionally discreet execution.",
    ingredients: { lantern: 1, hat: 1 },
    stats: { stealth: 4 },
    art: "lantern",
    color: "lavender",
  },
  {
    id: "duke",
    name: "The Duke of Ducks",
    desc: "A floral coronation for your most confident companion.",
    ingredients: { duck: 1, flowers: 1 },
    stats: { charm: 4, bravery: 1 },
    art: "duck",
    color: "pink",
  },
];
export const BADGES = [
  {
    id: "shopper",
    name: "First treasure",
    desc: "Buy your first piece of equipment.",
    icon: "bag",
  },
  {
    id: "negotiator",
    name: "Goblin economics",
    desc: "Complete a purchase with a haggled discount.",
    icon: "coin",
  },
  {
    id: "alchemist",
    name: "Beautifully questionable",
    desc: "Craft a relic in the workshop.",
    icon: "flask",
  },
  {
    id: "adventurer",
    name: "Beyond the counter",
    desc: "Complete a quest successfully.",
    icon: "compass",
  },
  {
    id: "critical",
    name: "A little too lucky",
    desc: "Roll a natural twenty.",
    icon: "dice",
  },
  {
    id: "cartographer",
    name: "Every crooked corner",
    desc: "Successfully complete all four quests.",
    icon: "map",
  },
];
export function initialGame() {
  return {
    view: "market",
    hero: { name: "Wanderer", classId: "knight" },
    inventory: {},
    equipped: [],
    created: [],
    xp: 0,
    completed: [],
    rewarded: [],
    visited: [],
    badges: [],
    journal: [],
    quest: null,
    lastRoll: null,
    notice: "Your next story starts at the counter.",
    night: false,
  };
}
export function heroStats(game) {
  const stats = {
    ...(CLASSES.find((c) => c.id === game.hero.classId) || CLASSES[0]).stats,
  };
  for (const id of game.equipped) {
    if (!game.inventory[id]) continue;
    const bonus =
      GEAR_BONUSES[id] || game.created.find((i) => i.id === id)?.stats || {};
    for (const key of ["bravery", "charm", "stealth"])
      stats[key] += bonus[key] || 0;
  }
  return stats;
}
export function heroLevel(game) {
  return 1 + Math.floor(game.xp / 40);
}
export function randomD20() {
  const n = new Uint32Array(1);
  do {
    globalThis.crypto.getRandomValues(n);
  } while (n[0] >= 4294967280);
  return (n[0] % 20) + 1;
}
function note(g, text) {
  g.notice = text;
  g.journal = [{ id: (g.journal[0]?.id || 0) + 1, text }, ...g.journal].slice(
    0,
    50,
  );
}
function badge(g, id) {
  if (!g.badges.includes(id)) g.badges.push(id);
}
export function onPurchase(game, cart, discount) {
  const g = structuredClone(game || initialGame());
  for (const [id, n] of Object.entries(cart))
    g.inventory[id] = (g.inventory[id] || 0) + n;
  badge(g, "shopper");
  if (discount) badge(g, "negotiator");
  note(
    g,
    "New treasures joined your inventory. Equip them before your next adventure.",
  );
  return g;
}
export function reduceGame(state, name, ctx = {}, roll = randomD20) {
  const s = { ...state, game: structuredClone(state.game || initialGame()) };
  const g = s.game;
  if (
    name === "navigate_realm" &&
    ["market", "quests", "hero", "workshop", "journal"].includes(ctx.view)
  )
    g.view = ctx.view;
  if (name === "save_hero" && CLASSES.some((c) => c.id === ctx.classId)) {
    g.hero = {
      name:
        String(ctx.name || "Wanderer")
          .trim()
          .slice(0, 28) || "Wanderer",
      classId: ctx.classId,
    };
    note(
      g,
      `Meet ${g.hero.name}, the ${CLASSES.find((c) => c.id === ctx.classId).name.toLowerCase()}.`,
    );
  }
  if (name === "equip_gear" && g.inventory[ctx.id] > 0) {
    if (g.equipped.includes(ctx.id))
      g.equipped = g.equipped.filter((id) => id !== ctx.id);
    else if (g.equipped.length < 3) g.equipped.push(ctx.id);
    else g.notice = "Three treasures at a time. Unequip one to make room.";
  }
  if (name === "toggle_night") g.night = !g.night;
  if (name === "select_quest") {
    const q = QUESTS.find((q) => q.id === ctx.id);
    if (q) {
      g.quest = {
        id: q.id,
        step: 0,
        successes: 0,
        waiting: false,
        finished: false,
      };
      g.lastRoll = null;
      g.view = "quests";
      s.mode = q.mode;
      s.filter = "Recommended";
      s.itemIds = null;
      note(g, `Quest accepted: ${q.name}.`);
    }
  }
  if (
    name === "roll_encounter" &&
    g.quest &&
    !g.quest.finished &&
    !g.quest.waiting &&
    g.quest.step === ctx.step
  ) {
    const q = QUESTS.find((q) => q.id === g.quest.id);
    const scene = q?.scenes[g.quest.step];
    const c = scene?.choices.find((c) => c.id === ctx.id);
    if (c) {
      const face = roll();
      if (!Number.isInteger(face) || face < 1 || face > 20)
        throw new Error("Invalid d20 roll");
      const modifier = heroStats(g)[c.stat];
      const success = face === 20 || (face !== 1 && face + modifier >= c.dc);
      g.lastRoll = {
        face,
        modifier,
        total: face + modifier,
        dc: c.dc,
        success,
        stat: c.stat,
        text: success ? c.win : c.lose,
        label: c.label,
      };
      g.quest.waiting = true;
      if (success) g.quest.successes++;
      if (face === 20) badge(g, "critical");
      note(
        g,
        `${scene.title}: rolled ${face} + ${modifier}. ${success ? "Success!" : "A memorable complication."}`,
      );
    }
  }
  if (name === "advance_quest" && g.quest?.waiting && !g.quest.finished) {
    const q = QUESTS.find((q) => q.id === g.quest.id);
    if (g.quest.step < 2) {
      g.quest.step++;
      g.quest.waiting = false;
      g.lastRoll = null;
    } else {
      g.quest.finished = true;
      g.quest.waiting = false;
      const won = g.quest.successes >= 2;
      let reward = 0;
      if (won && !g.rewarded.includes(q.id)) {
        reward = q.reward;
        s.balance += reward;
        g.xp += 30;
        g.rewarded.push(q.id);
      } else if (!g.visited.includes(q.id)) g.xp += 5;
      if (!g.visited.includes(q.id)) g.visited.push(q.id);
      if (won && !g.completed.includes(q.id)) g.completed.push(q.id);
      if (won) badge(g, "adventurer");
      if (g.completed.length === 4) badge(g, "cartographer");
      g.quest.reward = reward;
      g.quest.won = won;
      note(
        g,
        won
          ? `${q.name}: a story worth telling. ${reward ? `Earned ${reward} gold and 30 XP.` : "Replay completed; treasure already claimed."}`
          : `${q.name}: not quite legendary. Try another class or equip different gear.`,
      );
    }
  }
  if (name === "craft_relic") {
    const recipe = RECIPES.find((r) => r.id === ctx.id);
    if (
      recipe &&
      Object.entries(recipe.ingredients).every(
        ([id, n]) => g.inventory[id] >= n,
      )
    ) {
      for (const [id, n] of Object.entries(recipe.ingredients)) {
        g.inventory[id] -= n;
        if (!g.inventory[id]) {
          delete g.inventory[id];
          g.equipped = g.equipped.filter((i) => i !== id);
        }
      }
      const id = "relic_" + (g.created.length + 1);
      const relic = {
        ...recipe,
        id,
        recipeId: recipe.id,
        name:
          String(ctx.name || "")
            .trim()
            .slice(0, 36) || recipe.name,
      };
      g.created.push(relic);
      g.inventory[id] = 1;
      g.xp += 10;
      badge(g, "alchemist");
      note(g, `Crafted ${relic.name}. A little magic, entirely your own.`);
    } else
      g.notice = "You need every ingredient before you can craft this relic.";
  }
  return s;
}
export function isGameAction(name) {
  return [
    "navigate_realm",
    "save_hero",
    "equip_gear",
    "toggle_night",
    "select_quest",
    "roll_encounter",
    "advance_quest",
    "craft_relic",
  ].includes(name);
}
export function saveProgress(state, storage, key = "goblin-progress-v1") {
  try {
    storage.setItem(
      key,
      JSON.stringify({
        version: 1,
        state: {
          ...state,
          game: { ...state.game, quest: null, lastRoll: null },
          purchased: null,
          offer: false,
        },
      }),
    );
    return true;
  } catch {
    return false;
  }
}
export function restoreProgress(storage, fallback, key = "goblin-progress-v1") {
  try {
    const saved = JSON.parse(storage.getItem(key));
    const s = saved?.state;
    const g = s?.game;
    if (
      saved?.version !== 1 ||
      !g ||
      !CLASSES.some((c) => c.id === g.hero?.classId) ||
      !Number.isFinite(s.balance) ||
      s.balance < 0 ||
      s.balance > 99999 ||
      !Array.isArray(g.equipped) ||
      !g.inventory ||
      typeof g.inventory !== "object" ||
      Array.isArray(g.inventory)
    )
      return fallback;
    const validBase = new Set(Object.keys(GEAR_BONUSES));
    const relics = (Array.isArray(g.created) ? g.created : [])
      .slice(0, 100)
      .flatMap((i) => {
        const recipe = RECIPES.find((r) => r.id === i.recipeId);
        return recipe && /^relic_\d+$/.test(i.id)
          ? [
              {
                ...recipe,
                id: i.id,
                recipeId: recipe.id,
                name: String(i.name).slice(0, 36),
              },
            ]
          : [];
      });
    const valid = new Set([...validBase, ...relics.map((i) => i.id)]);
    const inventory = Object.fromEntries(
      Object.entries(g.inventory).filter(
        ([id, n]) => valid.has(id) && Number.isInteger(n) && n > 0 && n <= 999,
      ),
    );
    return {
      ...fallback,
      balance: s.balance,
      budget: s.balance,
      game: {
        ...initialGame(),
        hero: {
          name: String(g.hero.name || "Wanderer").slice(0, 28),
          classId: g.hero.classId,
        },
        inventory,
        created: relics,
        equipped: [...new Set(g.equipped.filter((id) => inventory[id]))].slice(
          0,
          3,
        ),
        xp: Math.min(99999, Math.max(0, Number.isInteger(g.xp) ? g.xp : 0)),
        completed: QUESTS.filter((q) => g.completed?.includes(q.id)).map(
          (q) => q.id,
        ),
        rewarded: QUESTS.filter((q) => g.rewarded?.includes(q.id)).map(
          (q) => q.id,
        ),
        visited: QUESTS.filter((q) => g.visited?.includes(q.id)).map(
          (q) => q.id,
        ),
        badges: BADGES.filter((b) => g.badges?.includes(b.id)).map((b) => b.id),
        night: !!g.night,
        journal: Array.isArray(g.journal)
          ? g.journal
              .slice(0, 50)
              .filter((e) => typeof e.text === "string")
              .map((e, i) => ({ id: 50 - i, text: e.text.slice(0, 400) }))
          : [],
      },
    };
  } catch {
    return fallback;
  }
}
