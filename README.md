# Goblin Market

A small, playful demonstration of [A2UI](https://a2ui.org/quickstart/): an opinionated goblin shopkeeper helps you prepare for an absurd quest.

Tell Grimble you're fighting a dragon. Add a fireproof umbrella and a little liquid courage. Haggle. Then say: **“Actually, the dragon is my date.”** The shop changes to gifts and a date-preparation checklist.

## Run locally

Requires Node.js 22+ and npm.

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. No API key is required. For a production build:

```sh
npm test
npm run build
```

The build emits `dist/server/index.js`, a Cloudflare-compatible Worker with embedded React assets and the session endpoints. `dist/client/` contains the client build. The frontend alone can be served statically, but Google sign-in requires the Worker. `npm run dev` starts the frontend; authentication behavior is covered by the server tests. `.openai/hosting.json` is the existing Sites deployment identity; use your own hosting configuration when deploying a separate instance.

## New gameplay features

- **Interactive quest map:** four places and four three-chapter stories, with different approaches to each encounter.
- **Character creation:** name your hero and choose Reluctant Knight, Disaster Bard, or Pocket Alchemist.
- **Inventory and equipment:** purchases go into a treasure chest; equip up to three items to improve bravery, charm, and stealth.
- **Alchemy workshop:** combine owned ingredients, name your own relic, and equip the result. Crafting consumes ingredients and earns XP.
- **Branching d20 encounters:** class and gear modifiers affect skill checks; natural 20 succeeds, natural 1 fails. First successful completion grants gold and XP; replays do not duplicate rewards.
- **Achievement chronicle:** six badges and an adventure journal track purchases, crafting, critical rolls, and completed quests.
- **Moonlit atmosphere:** day/night palettes and opt-in synthesized ambient sound, with reduced-motion support.

Progress is saved in this browser. Signing into a Google profile separates that account's local save from guest and other account saves. It does not provide cross-device cloud saves. API keys remain memory-only and are never part of a saved game.

## Google / Gmail sign-in

The Google Identity Services button is backed by server-side ID-token verification against Google's signing keys. The Worker validates issuer, audience, expiry, nonce, and verified email, then issues an eight-hour signed, Secure, HTTP-only, SameSite cookie. Authentication endpoints enforce same-origin POSTs. No Gmail inbox access or Google client secret is needed.

Configure these **server runtime variables** in Sites:

- `GOOGLE_CLIENT_ID`: your Google OAuth **Web application** client ID.
- `SESSION_SECRET`: a random secret of at least 32 characters, used only by the server to sign sessions.

In Google Cloud Console, configure the consent screen, create a Web application client, and add `https://goblin-market-a2ui.sunlitbluff3.chatgpt.site` as an authorized JavaScript origin. While the consent screen is in testing mode, add the intended Gmail users as test users. The app does not need a redirect URI because Google Identity Services supplies an ID token through its callback.

When either runtime variable is absent, the app honestly displays that Google sign-in awaits configuration; all guest gameplay remains available. The host's existing Sites/ChatGPT access boundary is preserved: Google profile sign-in does not make a private Site public or grant access to uninvited visitors.

## What is real A2UI here?

The app uses the official **`@a2ui/web_core` 0.15.0** message processor and **`@a2ui/react` 0.15.0** renderer with the **A2UI 1.0** wire protocol. All shop content inside the surface is instantiated by the SDK from catalog-approved component messages; React supplies the component implementations. The navigation, chat, and inspector are ordinary application UI.

- **Catalog:** fourteen custom component types with Zod schemas, dynamic bindings, child references, and declared actions.
- **`createSurface`:** registers the shop with its component tree and initial data model.
- **`updateDataModel`:** updates quantities, gold, discount, and totals without replacing the tree.
- **`updateComponents`:** changes the available wares and adds/removes the date checklist and receipt.
- **Actions:** add/remove, filter, sort, haggle, accept/decline, purchase, and dismiss are dispatched by the SDK to the agent controller.
- **Local bindings:** the date approach and checklist update through the SDK's generated setters without an agent call.

**Behind the magic** shows the actual processed messages, live data model, and exported catalog. You can copy JSON or download the message log as JSONL. API keys are never included in logs.

```mermaid
flowchart LR
  Quest[Quest / action] --> Agent[Scripted or live agent]
  Agent --> Adapter[Trusted catalog adapter]
  Adapter --> Messages[A2UI 1.0 messages]
  Messages --> Processor[Official MessageProcessor]
  Processor --> Surface[Official React surface]
  Surface --> Quest
```

## Two agent modes

**Scripted demo** is the default and is visibly labeled in the app. It supports dragon battles, dragon dates, stealth heists, and forest adventures. It is deterministic, browser-local, and requires no external service. This is a protocol demonstration, not an LLM running secretly behind the scenes.

**Live AI** is optional: click **Configure** under the chat composer, choose a provider, enter that provider's API key, and connect. Each provider has its own in-memory key and editable model name. Switching providers disconnects the live agent until you explicitly connect again; keys are never reused across providers.

| Provider | Default model       | Native API                                                 |
| -------- | ------------------- | ---------------------------------------------------------- |
| OpenAI   | `gpt-4.1-mini`      | Chat Completions with JSON output                          |
| Claude   | `claude-sonnet-5-5` | Anthropic Messages with a structured `present_market` tool |
| Gemini   | `gemini-3.8-flash`  | Google GenerateContent with JSON schema output             |

Use a model your API account can access; the field is editable. Requests go directly from the browser to the selected provider. Keys exist only in the current tab's React memory. They are not persisted, logged, or sent to the hosting server. Refreshing the page or choosing **Use demo mode** in settings clears all keys. The selected provider bills usage to your account.

Claude's browser integration uses Anthropic's documented direct-browser-access header. Your Anthropic organization must permit browser API requests; otherwise Claude returns an access/CORS error. All three adapters have automated tests with mocked API responses; paid live calls have not been exercised with real account keys.

API references: [OpenAI Chat Completions](https://platform.openai.com/docs/api-reference/chat), [Claude Messages](https://platform.claude.com/docs/en/api/messages), [Gemini GenerateContent](https://ai.google.dev/api/generate-content).

The model returns a constrained plan (`mode`, `message`, `itemIds`, `budget`). A trusted adapter compiles that plan into the approved A2UI components. This deliberately small example demonstrates agent-selected layouts; it does not ask the model to invent arbitrary HTML or raw A2UI trees. Item prices, quantities, discount arithmetic, and purchase validation stay in code. In a production commerce app, enforce those rules on a server.

## Demo in two minutes

1. Start in the dragon-survival quest with 50 gold.
2. Add **Fireproof Umbrella** and two **Liquid Courage** potions: 32 gold.
3. Open **Behind the magic → Messages**: show the action and `updateDataModel` messages.
4. Haggle and accept: save 6 gold, total 26. Buy: balance becomes 24 and a receipt lists your equipment.
5. Click **Plot twist: it’s a date.** Show the gift selection and new date checklist.
6. Check a preparation item; open **Data model** to show the local bound value.
7. Click the reset icon by **At the counter** to begin again.

## Source map

| File                | Responsibility                                                                      |
| ------------------- | ----------------------------------------------------------------------------------- |
| `src/game.mjs`      | Quest scenes, character stats, inventory, crafting, achievements, save validation   |
| `src/realm.jsx`     | A2UI gameplay components and action bindings                                        |
| `server/worker.mjs` | Google identity verification, signed sessions, protected auth routes, asset serving |
| `src/domain.mjs`    | Inventory, quest planning, search, cart arithmetic, and action rules                |
| `src/protocol.jsx`  | Catalog schemas, React implementations, data bindings, A2UI messages                |
| `src/main.jsx`      | App shell, agent loop, optional OpenAI connection, inspector                        |
| `src/art.jsx`       | Original SVG illustrations                                                          |
| `src/style.css`     | Responsive visual design and reduced-motion support                                 |
| `test/`             | Cart behavior and validation with the real A2UI processor                           |

Tests cover quantity limits, unknown items, discount acceptance, overspending, checkout receipts, budget/allergy filtering, sorting, all four quest trees, data updates, and rejecting components outside the catalog. A jsdom integration test also mounts the official React renderer, clicks Add, checks the bound satchel total, switches to the date tree, and verifies that the checklist updates locally without an agent call. The interface and provider selector were also inspected in a local recording build. The published private site requires owner sign-in. Provider tests cover native request formats, key isolation, response validation, refusals/truncation, and redacted errors; they do not make paid API calls.

Refreshing restores local gameplay progress and forgets API keys. No real payments or gameplay database are involved. Google authentication uses server-verified sessions; local saves are scoped to the signed-in Google profile. Authentication tests use locally generated RSA-signed Google-style tokens; an actual Google account login still requires the configured client ID.

## Export a recording build

```sh
npm run export:recording
python3 -m http.server 4281 --bind 127.0.0.1 --directory artifacts/recording
```

Open `http://127.0.0.1:4281/app.html` and record the demo flow above. This creates a self-contained copy of the same app; it does not change the hosted site or its access controls. Use demo mode when recording so credentials stay out of the footage.

## License

Apache-2.0. See [LICENSE](LICENSE). A2UI is an Apache-2.0 project by Google and contributors; its packages retain their own notices.
