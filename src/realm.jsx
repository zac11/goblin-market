import React from "react";
import { z } from "zod";
import { CommonSchemas as C } from "@a2ui/web_core/v1_0";
import { createComponentImplementation } from "@a2ui/react";
import {
  Compass,
  Map,
  FlaskConical,
  BookOpen,
  UserRound,
  ShoppingBag,
  Shield,
  Heart,
  Footprints,
  Flame,
  Moon,
  Sun,
  Star,
  Music,
  Check,
  Lock,
  ArrowRight,
  Plus,
  Sparkles,
  Dices,
  Trophy,
  Package,
  Coins,
} from "lucide-react";
import {
  CLASSES,
  QUESTS,
  RECIPES,
  BADGES,
  heroStats,
  heroLevel,
} from "./game.mjs";
import { byId } from "./domain.mjs";
import { ItemArt, Coin } from "./art";
const entry = (name, shape, View) =>
  createComponentImplementation({ name, schema: z.object(shape) }, View);
const actionList = z.array(z.object({ id: z.string(), action: C.Action }));
const icons = {
  shield: Shield,
  music: Music,
  flask: FlaskConical,
  flame: Flame,
  heart: Heart,
  moon: Moon,
  star: Star,
  bag: ShoppingBag,
  coin: Coins,
  compass: Compass,
  dice: Dices,
  map: Map,
};
const statIcons = { bravery: Shield, charm: Heart, stealth: Footprints };
const icon = (name, size = 18) => {
  const Icon = icons[name] || Star;
  return <Icon size={size} />;
};
const gear = (game, id) => game.created.find((i) => i.id === id) || byId(id);
const action = (actions, id) => actions?.find((a) => a.id === id)?.action;
function Stats({ game }) {
  const stats = heroStats(game);
  return (
    <div className="hero-stats">
      {Object.entries(stats).map(([name, n]) => {
        const Icon = statIcons[name];
        return (
          <div key={name}>
            <Icon size={16} />
            <strong>+{n}</strong>
            <span>{name}</span>
          </div>
        );
      })}
    </div>
  );
}
const RealmNav = entry(
  "RealmNav",
  { state: C.DynamicValue, actions: actionList, onNight: C.Action },
  ({ props }) => (
    <div className="realm-nav">
      <div
        className="realm-tabs"
        role="tablist"
        aria-label="Explore Goblin Market"
      >
        {[
          ["market", "Market", ShoppingBag],
          ["quests", "Quest map", Map],
          ["hero", "Adventurer", UserRound],
          ["workshop", "Alchemy", FlaskConical],
          ["journal", "Chronicle", BookOpen],
        ].map(([id, label, Icon]) => (
          <button
            role="tab"
            aria-selected={props.state.view === id}
            className={props.state.view === id ? "active" : ""}
            onClick={action(props.actions, id)}
            key={id}
          >
            <Icon size={15} />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <button
        className="night-toggle"
        onClick={props.onNight}
        aria-label={
          props.state.night ? "Switch to day market" : "Switch to night market"
        }
      >
        {props.state.night ? <Moon size={15} /> : <Sun size={15} />}
        <span>{props.state.night ? "Moonlit market" : "Sunlit market"}</span>
      </button>
    </div>
  ),
);
const HeroStrip = entry(
  "HeroStrip",
  { state: C.DynamicValue, onHero: C.Action, onQuest: C.Action },
  ({ props }) => {
    const g = props.state;
    const c = CLASSES.find((c) => c.id === g.hero.classId) || CLASSES[0];
    return (
      <section className="hero-strip">
        <button className="hero-mini" onClick={props.onHero}>
          <span className="class-seal">{icon(c.icon, 20)}</span>
          <span>
            <strong>{g.hero.name}</strong>
            <small>
              {c.name} · Level {heroLevel(g)}
            </small>
          </span>
        </button>
        <div className="xp-track">
          <span>{g.xp % 40} / 40 XP to next level</span>
          <div>
            <i style={{ width: ((g.xp % 40) / 40) * 100 + "%" }} />
          </div>
        </div>
        <Stats game={g} />
        <button className="realm-button subtle" onClick={props.onQuest}>
          Find an adventure <ArrowRight size={14} />
        </button>
      </section>
    );
  },
);
function WorldMap({ game, actions }) {
  return (
    <div className="world-map">
      <svg viewBox="0 0 800 310" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern
            id="map-dots"
            width="22"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r=".8" fill="currentColor" opacity=".11" />
          </pattern>
        </defs>
        <rect width="800" height="310" fill="url(#map-dots)" />
        <path
          d="M0 220C125 280 122 81 268 118S410 300 515 172 638 46 800 100"
          fill="none"
          stroke="var(--map-water)"
          strokeWidth="22"
        />
        <path
          d="M200 75Q370 25 610 90L520 225Q350 280 200 210Z"
          fill="none"
          stroke="var(--map-road)"
          strokeWidth="2"
          strokeDasharray="6 8"
        />
        {[
          [80, 80],
          [350, 55],
          [110, 215],
          [710, 185],
          [430, 240],
        ].map(([x, y]) => (
          <g
            key={x}
            transform={`translate(${x} ${y})`}
            stroke="var(--map-ink)"
            opacity=".3"
          >
            <path
              d="M0 18L12-10l12 28zm7 0 12-28 12 28z"
              fill="var(--map-tree)"
            />
          </g>
        ))}
        <path
          d="M598 57l20-34 25 34m-12 0 22-45 27 45"
          fill="none"
          stroke="var(--map-ink)"
          strokeWidth="2"
          opacity=".3"
        />
        <text
          x="400"
          y="164"
          textAnchor="middle"
          fill="var(--map-ink)"
          opacity=".45"
          fontFamily="Georgia,serif"
          fontSize="18"
          fontStyle="italic"
        >
          The Slightly Uncertain Realm
        </text>
        <path d="M739 258v-25m-10 12h20" stroke="var(--map-ink)" opacity=".5" />
        <text
          x="739"
          y="225"
          textAnchor="middle"
          fill="var(--map-ink)"
          opacity=".5"
          fontSize="10"
        >
          N
        </text>
      </svg>
      {QUESTS.map((q) => (
        <button
          key={q.id}
          className={`map-pin ${q.color} ${game.quest?.id === q.id ? "selected" : ""}`}
          style={{ left: q.x + "%", top: q.y + "%" }}
          onClick={action(actions, q.id)}
          aria-label={`Select quest: ${q.name}`}
        >
          <span>
            {game.completed.includes(q.id) ? (
              <Check size={19} />
            ) : (
              icon(q.icon, 20)
            )}
          </span>
          <small>{q.location}</small>
        </button>
      ))}
    </div>
  );
}
const QuestBoard = entry(
  "QuestBoard",
  {
    state: C.DynamicValue,
    quests: actionList,
    choices: actionList,
    onAdvance: C.Action,
    onMarket: C.Action,
    onHero: C.Action,
  },
  ({ props }) => {
    const g = props.state;
    const q = QUESTS.find((q) => q.id === g.quest?.id);
    const run = g.quest;
    const scene = q?.scenes[run.step];
    return (
      <section className="realm-page">
        <div className="realm-page-heading">
          <div>
            <div className="eyebrow">THERE’S A WHOLE WORLD OUT THERE</div>
            <h1>Pick a path. Make a little legend.</h1>
            <p>Four unlikely adventures. Every choice has a story.</p>
          </div>
          <span className="realm-count">
            <Compass size={16} />
            {g.completed.length} / 4 explored
          </span>
        </div>
        <WorldMap game={g} actions={props.quests} />
        {q ? (
          <div className="encounter-layout">
            <article className={`encounter-card ${q.color}`}>
              <div className="encounter-topline">
                <span>{q.location}</span>
                <span>
                  {run.finished
                    ? "STORY COMPLETE"
                    : `CHAPTER ${run.step + 1} OF 3`}
                </span>
              </div>
              <div className="chapter-track">
                {[0, 1, 2].map((n) => (
                  <i key={n} className={n <= run.step ? "done" : ""} />
                ))}
              </div>
              {run.finished ? (
                <div className="quest-finish">
                  <span className="finish-seal">
                    {run.won ? <Trophy size={30} /> : <Compass size={30} />}
                  </span>
                  <h2>
                    {run.won
                      ? "A legend, more or less."
                      : "A story worth trying again."}
                  </h2>
                  <p>
                    {run.successes} of 3 encounters succeeded.{" "}
                    {run.reward
                      ? `${run.reward} gold and 30 XP are yours.`
                      : run.won
                        ? "You’ve already claimed this quest’s treasure."
                        : "Equip different gear or try another class for a fresh approach."}
                  </p>
                  <div className="realm-actions">
                    <button
                      className="realm-button"
                      onClick={action(props.quests, q.id)}
                    >
                      Play this story again <Dices size={15} />
                    </button>
                    <button
                      className="realm-button subtle"
                      onClick={props.onMarket}
                    >
                      Back to Grimble
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h2>{scene.title}</h2>
                  <p className="encounter-story">{scene.text}</p>
                  {!run.waiting ? (
                    <>
                      <div className="choice-label">
                        HOW WILL YOU HANDLE THIS?
                      </div>
                      <div className="encounter-choices">
                        {scene.choices.map((c) => (
                          <button
                            key={c.id}
                            onClick={action(props.choices, c.id)}
                          >
                            <span>
                              {React.createElement(statIcons[c.stat], {
                                size: 18,
                              })}
                              <strong>{c.label}</strong>
                            </span>
                            <small>
                              {c.stat} · target {c.dc} <ArrowRight size={13} />
                            </small>
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div
                      className={`dice-result ${g.lastRoll.success ? "success" : "complication"}`}
                      role="status"
                      key={run.step + "_" + g.lastRoll.face}
                    >
                      <div className="dice-face">
                        <span>d20</span>
                        <strong>{g.lastRoll.face}</strong>
                      </div>
                      <div>
                        <div className="roll-math">
                          {g.lastRoll.face} + {g.lastRoll.modifier}{" "}
                          {g.lastRoll.stat} ={" "}
                          <strong>{g.lastRoll.total}</strong>
                          <span>target {g.lastRoll.dc}</span>
                        </div>
                        <h3>
                          {g.lastRoll.face === 20
                            ? "Natural twenty. Legendary timing."
                            : g.lastRoll.success
                              ? "A splendid little success."
                              : "A creative complication."}
                        </h3>
                        <p>{g.lastRoll.text}</p>
                        <button
                          className="realm-button"
                          onClick={props.onAdvance}
                        >
                          {run.step === 2
                            ? "Finish your story"
                            : "Continue the adventure"}{" "}
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </article>
            <aside className="quest-kit">
              <div className="eyebrow">YOUR ADVENTURING SELF</div>
              <h3>{g.hero.name}</h3>
              <Stats game={g} />
              <p>
                Your class and up to three equipped treasures add bonuses to
                your roll. A natural 20 always succeeds; a 1 always complicates
                things.
              </p>
              <button className="realm-button subtle" onClick={props.onHero}>
                Check your equipment <Package size={14} />
              </button>
              <div className="reward-note">
                <Coin size={22} />
                <span>
                  {g.rewarded.includes(q.id)
                    ? "Treasure already claimed"
                    : `${q.reward} gold + 30 XP`}
                  <small>Rewards once per successful quest</small>
                </span>
              </div>
            </aside>
          </div>
        ) : (
          <div className="quest-invitation">
            <Compass size={26} />
            <div>
              <h3>A map is just a story waiting for you.</h3>
              <p>
                Select a place above or a quest below. You can play without an
                API key.
              </p>
            </div>
          </div>
        )}
        <div className="quest-cards">
          {QUESTS.map((q) => (
            <button
              className={`quest-choice ${q.color} ${g.quest?.id === q.id ? "active" : ""}`}
              onClick={action(props.quests, q.id)}
              key={q.id}
            >
              <span className="quest-choice-icon">{icon(q.icon, 21)}</span>
              <div>
                <small>{q.location}</small>
                <h3>{q.name}</h3>
                <p>{q.subtitle}</p>
              </div>
              <span className="quest-card-reward">
                {g.completed.includes(q.id) ? (
                  <Check size={17} />
                ) : (
                  <>
                    <Coin size={15} />
                    {q.reward}
                  </>
                )}
              </span>
            </button>
          ))}
        </div>
      </section>
    );
  },
);
const AdventurerPanel = entry(
  "AdventurerPanel",
  {
    state: C.DynamicValue,
    name: C.DynamicString,
    classId: C.DynamicString,
    onSave: C.Action,
    equipment: actionList,
    onMarket: C.Action,
  },
  ({ props }) => {
    const g = props.state;
    const owned = Object.entries(g.inventory).filter(([, n]) => n > 0);
    return (
      <section className="realm-page">
        <div className="realm-page-heading">
          <div>
            <div className="eyebrow">SOME HEROES WEAR QUESTIONABLE HATS</div>
            <h1>Your legend. Your loadout.</h1>
            <p>
              Choose a calling, give yourself a name, and dress for the
              disaster.
            </p>
          </div>
          <span className="realm-count">
            Level {heroLevel(g)} · {g.xp} XP
          </span>
        </div>
        <div className="hero-editor">
          <label>
            What shall the bards call you?
            <input
              value={props.name || ""}
              maxLength={28}
              onChange={(e) => props.setName(e.target.value)}
              aria-label="Adventurer name"
            />
          </label>
          <div className="class-cards">
            {CLASSES.map((c) => (
              <button
                className={props.classId === c.id ? "selected" : ""}
                onClick={() => props.setClassId(c.id)}
                key={c.id}
              >
                {icon(c.icon, 25)}
                <h3>{c.name}</h3>
                <small>{c.title}</small>
                <p>{c.desc}</p>
                <span>
                  {Object.entries(c.stats).map(([stat, n]) => (
                    <i key={stat}>
                      {stat} +{n}
                    </i>
                  ))}
                </span>
                {props.classId === c.id && (
                  <Check className="class-selected" size={17} />
                )}
              </button>
            ))}
          </div>
          <button className="realm-button" onClick={props.onSave}>
            Make it official <Check size={15} />
          </button>
        </div>
        <div className="inventory-heading">
          <div>
            <h2>Your treasure chest</h2>
            <p>
              Equip up to 3 unique treasures. Every bonus counts on your next
              quest.
            </p>
          </div>
          <span>{g.equipped.length} / 3 equipped</span>
        </div>
        {owned.length ? (
          <div className="owned-grid">
            {owned.map(([id, n]) => {
              const i = gear(g, id);
              if (!i) return null;
              return (
                <article
                  className={`owned-card ${g.equipped.includes(id) ? "equipped" : ""}`}
                  key={id}
                >
                  <div className={`owned-art ${i.color}`}>
                    <ItemArt id={i.art || id} />
                  </div>
                  <div>
                    <small>
                      {g.created.some((i) => i.id === id)
                        ? "HANDCRAFTED RELIC"
                        : i.kind}{" "}
                      · ×{n}
                    </small>
                    <h3>{i.name}</h3>
                    <button
                      className="realm-button subtle"
                      onClick={action(props.equipment, id)}
                      disabled={
                        !g.equipped.includes(id) && g.equipped.length >= 3
                      }
                    >
                      {g.equipped.includes(id) ? (
                        <>
                          <Check size={13} /> Equipped · remove
                        </>
                      ) : (
                        <>
                          <Plus size={13} /> Equip treasure
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="realm-empty">
            <Package size={32} />
            <h3>Every great collection starts with one oddity.</h3>
            <p>
              Your purchases arrive here. Nothing goes missing between quests.
            </p>
            <button className="realm-button" onClick={props.onMarket}>
              Find your first treasure <ShoppingBag size={15} />
            </button>
          </div>
        )}
        <div className="loadout-total">
          <span>Your current bonuses</span>
          <Stats game={g} />
        </div>
        <p className="realm-notice" role="status">
          {g.notice}
        </p>
      </section>
    );
  },
);
const AlchemyWorkshop = entry(
  "AlchemyWorkshop",
  {
    state: C.DynamicValue,
    name: C.DynamicString,
    recipes: actionList,
    onMarket: C.Action,
    onHero: C.Action,
  },
  ({ props }) => {
    const g = props.state;
    return (
      <section className="realm-page">
        <div className="realm-page-heading">
          <div>
            <div className="eyebrow">A LITTLE SCIENCE. A LOT OF SPARKS.</div>
            <h1>Make something wonderfully unlikely.</h1>
            <p>
              Combine your treasures into a relic, then give it a name only you
              could invent.
            </p>
          </div>
          <span className="workshop-seal">
            <FlaskConical size={28} />
          </span>
        </div>
        <label className="relic-name">
          Name your next creation <span>(optional)</span>
          <input
            maxLength={36}
            value={props.name || ""}
            onChange={(e) => props.setName(e.target.value)}
            placeholder="e.g. The Mostly Harmless Thingamajig"
            aria-label="Relic name"
          />
        </label>
        <div className="recipe-grid">
          {RECIPES.map((r) => {
            const ready = Object.entries(r.ingredients).every(
              ([id, n]) => g.inventory[id] >= n,
            );
            return (
              <article className="recipe-card" key={r.id}>
                <div className={`recipe-art ${r.color}`}>
                  <ItemArt id={r.art} />
                  <span>
                    <Sparkles size={17} />
                  </span>
                </div>
                <div className="recipe-copy">
                  <small>
                    RECIPE {String(RECIPES.indexOf(r) + 1).padStart(2, "0")}
                  </small>
                  <h2>{r.name}</h2>
                  <p>{r.desc}</p>
                  <div className="recipe-bonuses">
                    {Object.entries(r.stats).map(([stat, n]) => (
                      <span key={stat}>
                        {React.createElement(statIcons[stat], { size: 12 })} +
                        {n} {stat}
                      </span>
                    ))}
                  </div>
                  <div className="ingredients">
                    {Object.entries(r.ingredients).map(([id, n]) => (
                      <div
                        key={id}
                        className={g.inventory[id] >= n ? "owned" : "missing"}
                      >
                        {g.inventory[id] >= n ? (
                          <Check size={13} />
                        ) : (
                          <Lock size={12} />
                        )}
                        <span>{byId(id)?.name}</span>
                        <small>
                          {Math.min(g.inventory[id] || 0, n)}/{n}
                        </small>
                      </div>
                    ))}
                  </div>
                  <button
                    className="realm-button"
                    disabled={!ready}
                    onClick={action(props.recipes, r.id)}
                  >
                    <FlaskConical size={14} />
                    {ready ? "Craft your relic" : "Find the ingredients first"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        <div className="crafting-note">
          <Sparkles size={18} />
          <p>
            Crafting consumes the ingredients and earns 10 XP. Your named relic
            goes straight into your treasure chest, ready to equip.
          </p>
          <button className="realm-button subtle" onClick={props.onHero}>
            Open inventory <ArrowRight size={14} />
          </button>
        </div>
        <p className="realm-notice" role="status">
          {g.notice}
        </p>
        <button className="realm-button subtle" onClick={props.onMarket}>
          Visit Grimble for ingredients <ShoppingBag size={14} />
        </button>
      </section>
    );
  },
);
const Chronicle = entry(
  "Chronicle",
  { state: C.DynamicValue, onQuest: C.Action },
  ({ props }) => {
    const g = props.state;
    return (
      <section className="realm-page">
        <div className="realm-page-heading">
          <div>
            <div className="eyebrow">PROOF THAT YOU WERE MOSTLY THERE</div>
            <h1>A chronicle of questionable greatness.</h1>
            <p>
              Small victories, unlikely inventions, and stories worth keeping.
            </p>
          </div>
          <span className="realm-count">
            <Trophy size={17} />
            {g.badges.length} / {BADGES.length} badges
          </span>
        </div>
        <div className="badge-grid">
          {BADGES.map((b) => (
            <article
              key={b.id}
              className={`badge-card ${g.badges.includes(b.id) ? "unlocked" : "locked"}`}
            >
              <span>{icon(b.icon, 27)}</span>
              <div>
                <small>
                  {g.badges.includes(b.id)
                    ? "UNLOCKED"
                    : "STILL A STORY TO TELL"}
                </small>
                <h3>{b.name}</h3>
                <p>{b.desc}</p>
              </div>
              {g.badges.includes(b.id) && <Check size={16} />}
            </article>
          ))}
        </div>
        <div className="inventory-heading">
          <div>
            <h2>Your adventure journal</h2>
            <p>The details become legends surprisingly quickly.</p>
          </div>
          <BookOpen size={21} />
        </div>
        {g.journal.length ? (
          <ol className="journal-list">
            {g.journal.map((e) => (
              <li key={e.id}>
                <span>✦</span>
                <p>{e.text}</p>
              </li>
            ))}
          </ol>
        ) : (
          <div className="realm-empty">
            <BookOpen size={31} />
            <h3>A beautifully blank first page.</h3>
            <p>
              Make a purchase, craft a relic, or follow a path beyond the
              counter.
            </p>
            <button className="realm-button" onClick={props.onQuest}>
              Begin a story <ArrowRight size={14} />
            </button>
          </div>
        )}
      </section>
    );
  },
);
export const realmComponents = [
  RealmNav,
  HeroStrip,
  QuestBoard,
  AdventurerPanel,
  AlchemyWorkshop,
  Chronicle,
];
export function realmNodes(state) {
  const g = state.game;
  const bind = (path) => ({ "@path": path });
  const ev = (name, context = {}) => ({ event: { name, context } });
  const nav = (view) => ev("navigate_realm", { view });
  const q = QUESTS.find((q) => q.id === g.quest?.id);
  return [
    {
      id: "realm_nav",
      component: "RealmNav",
      state: bind("/game"),
      actions: ["market", "quests", "hero", "workshop", "journal"].map(
        (id) => ({ id, action: nav(id) }),
      ),
      onNight: ev("toggle_night"),
    },
    {
      id: "hero_strip",
      component: "HeroStrip",
      state: bind("/game"),
      onHero: nav("hero"),
      onQuest: nav("quests"),
    },
    {
      id: "quest_board",
      component: "QuestBoard",
      state: bind("/game"),
      quests: QUESTS.map((q) => ({
        id: q.id,
        action: ev("select_quest", { id: q.id }),
      })),
      choices: (q?.scenes[g.quest.step]?.choices || []).map((c) => ({
        id: c.id,
        action: ev("roll_encounter", { id: c.id, step: g.quest.step }),
      })),
      onAdvance: ev("advance_quest"),
      onMarket: nav("market"),
      onHero: nav("hero"),
    },
    {
      id: "adventurer",
      component: "AdventurerPanel",
      state: bind("/game"),
      name: bind("/heroDraft/name"),
      classId: bind("/heroDraft/classId"),
      onSave: ev("save_hero", {
        name: bind("/heroDraft/name"),
        classId: bind("/heroDraft/classId"),
      }),
      equipment: Object.keys(g.inventory).map((id) => ({
        id,
        action: ev("equip_gear", { id }),
      })),
      onMarket: nav("market"),
    },
    {
      id: "workshop",
      component: "AlchemyWorkshop",
      state: bind("/game"),
      name: bind("/craftName"),
      recipes: RECIPES.map((r) => ({
        id: r.id,
        action: ev("craft_relic", { id: r.id, name: bind("/craftName") }),
      })),
      onMarket: nav("market"),
      onHero: nav("hero"),
    },
    {
      id: "chronicle",
      component: "Chronicle",
      state: bind("/game"),
      onQuest: nav("quests"),
    },
  ];
}
