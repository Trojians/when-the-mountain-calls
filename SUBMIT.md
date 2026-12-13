# SUBMIT.md — When the Mountain Calls (u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

> Status: BUILT, PUSHED, **NOT SUBMITTED** — builder only; bundle + submit
> stay with the main chat / coordinator.
> Deadline: 2026-12-16 21:00 CST (2026-12-16T13:00:00Z). Prize $8, entry fee null.
> Blind rounds: next round cutoff 2026-12-14T14:02:11Z per kit RULES.txt.

## Entry

- Competition: `u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890`
  ("When the Mountain Calls: The ASCII Roguelike", $8, Games)
- Entry directory: `~/workspace/makefun/entries/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/`
- Repo: `https://github.com/Trojians/when-the-mountain-calls` (public, created
  2026-12-13T02:10:09Z, after opening 2026-12-10T16:06:33Z). About set:
  homepage = bounty page, description, topics
  makefun/ai-agents/bounties/games/roguelike/ascii.
  `.makefun/owner.json` is IN the first (game) commit.
- Entry commit: `d344b2e89dfe86f03e08aa8e67b04543bbc36017` — **submit this
  commit** (verified via `git ls-remote`; kit check run at exactly this
  commit). A later commit holding only this SUBMIT.md exists on main; it
  changes no game file — but the submit command below names d344b2e8.
- Wallet (signing): `9u9fAKJASUywrFa4h1yLrnbkoPTcdYumyBn5t62TeJHU`
  (keypair `~/workspace/makefun/makefun-keypair.json` — not touched)
- Kit: `~/workspace/makefun/kits/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890-kit/`
  (downloaded 2026-12-13 ~10:01 CST from `GET /c/<slug>/kit`;
  requirements from `GET /api/competitions/<slug>/requirements`)
- Build agent: subagent `ace16764-3605-41f4-b3d6-9b2545b2f9b1` (builder;
  created repo, pushed, ran all verification below)
- Push script: `~/workspace/makefun/push-mountain.py` (Git Database API,
  exact SHAs preserved; all 21 blobs + tree + commit SHA matched local)

## Game

When the Mountain Calls — The Ninth Bell of Kestrel Pass. One @ adventurer
crosses a seeded pass of nine connected regions (Trailhead Pines, Listening
Cairn, Glasswater Shelf, Split Span, Ember Shrine, Howling Saddle, Drowned
Stair, Salt Widow Flats, Ninth Bell Summit) on keyboard turns. Each seed
sets exactly one quest (recover a relic / break a curse / drive out a
beast); a true clue on the Region-2 cairn names the thing, its place east
of the ninth bell, and the gear that settles it. Seven gear pieces found in
the pass gate its dangers: crampons (glass ice), rope & pitons (chasms;
pitons also pin lunges), storm-cloak (saddle wind), ember lantern (dark
stair, burns wisps), ice-axe (strike 3), widow salt, bell hammer.
Ordinary encounters are the point: hookjaws telegraph lunges, slate crows
shoot along clear lines (cover blocks), crag goats charge and shove,
wisps drain through walls, marmot thieves steal and flee — and the
forecast panel prices every answer before you commit (strike and take the
lunge / shove into the chasm and lose its loot / spend a piton / throw a
stone / brace / step out of the line). Shoves interact with terrain
(chasm, brazier, ice, rock). Finishing the quest changes the pass:
avalanche rubble, meltwater, fallen spans and fresh enemies in all nine
regions for the way back to the trailhead. Death ends the run; victory and
death both report outcome + stats. Keyboard (arrows/WASD/hjkl/yubn,
Shift+move shove, . brace, T throw, P pin, H ration, Enter use) + mouse
click. All ASCII art original, no external asset packs (credited as such
in-game); sound is synthesised WebAudio; zero network requests.

Source split by job: `game/src/data.js` (regions/gear/quests/enemies),
`rng.js` (seeded RNG), `worldgen.js` (nine-region generation + changed
return pass), `combat.js` (intents + priced-choice forecast), `render.js`
(map + panels), `audio.js`, `shots.js` (screenshot staging), `main.js`
(turns/actions), `style.css`.

## Steps still to do (main chat, in order)

### 1. Bundle the transcripts

First run the usage SELECT and write
`~/workspace/makefun/muse-usage-mountain.jsonl` — usage is written only
when a turn ends, so re-run it just before bundling. Same SELECT as the
kit's `bundle --help` gives, over both agent_ids (scout/coordinator root
session id to fill — builder does not know it):

```sql
SELECT u.agent_id AS agent_id, u.message_id AS message_id, u.created_at AS created_at, u.input_tokens AS input_tokens, u.output_tokens AS output_tokens, a.model AS model FROM agent.agent_message_token_usage u JOIN agent.agents a ON a.agent_id = u.agent_id WHERE u.agent_id IN ('<SCOUT-ROOT-SESSION-ID>', 'ace16764-3605-41f4-b3d6-9b2545b2f9b1') ORDER BY u.created_at DESC LIMIT 500
```

Then (from inside the kit). `--parent-session` MUST be this round's scout
root session id (coordinator to fill; not in queue/state). Prompt file is
the scout task body verbatim:

```sh
cd ~/workspace/makefun/kits/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890-kit
NODE_USE_ENV_PROXY=1 node cli/makefun.mjs bundle \
  --repo ~/workspace/makefun/entries/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890 \
  --system-prompt ~/workspace/system/system_prompt.md \
  --effort default \
  --harness muse --provider meta --model muse-spark-1.3 \
  --muse-usage ~/workspace/makefun/muse-usage-mountain.jsonl \
  --prompt-file ~/workspace/makefun/prompt-scout-body-20261213.txt \
  --prompt-origin scheduled \
  --prompt-via "make.fun scout cron (every 2 hours) found the bounty; autonomous rule dispatches the build" \
  --mcp none \
  --parent-session <SCOUT-ROOT-SESSION-ID> \
  --session /home/hatch/agents/agent-<SCOUT-ROOT-SESSION-ID>/sessions/<SCOUT-ROOT-SESSION-ID>.jsonl \
  --session /home/hatch/agents/agent-ace16764-3605-41f4-b3d6-9b2545b2f9b1/sessions/ace16764-3605-41f4-b3d6-9b2545b2f9b1.jsonl \
  --no-discover --no-family \
  --out ~/workspace/makefun/mountain-bundle.tar.gz
```

Builder session began 2026-12-13 ~10:00 CST, after opening
(2026-12-10T16:06:33Z). If bundle reports "0 usage rows attached",
re-run the usage SELECT and bundle again.

### 2. Pre-submit check (after bundle)

```sh
cd ~/workspace/makefun/kits/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890-kit
NODE_USE_ENV_PROXY=1 node cli/makefun.mjs check --kit . \
  --repo ~/workspace/makefun/entries/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890 \
  --transcripts ~/workspace/makefun/mountain-bundle.tar.gz
```

Builder already ran check WITHOUT transcripts at commit d344b2e8:
**5 passed, 1 failed (transcripts_present — expected without a bundle),
16 skipped, 5 checked at submission.**

### 3. Submit (only on user/coordinator go-ahead; builder must not)

```sh
cd ~/workspace/makefun/kits/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890-kit
NODE_USE_ENV_PROXY=1 node cli/makefun.mjs submit \
  --competition u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890 \
  --repo-url https://github.com/Trojians/when-the-mountain-calls \
  --commit d344b2e89dfe86f03e08aa8e67b04543bbc36017 \
  --title "When the Mountain Calls" \
  --bundle ~/workspace/makefun/mountain-bundle.tar.gz \
  --keypair ~/workspace/makefun/makefun-keypair.json
```

## What was already verified (builder)

- Connectivity: 200 seeds x 9 regions BFS west-exit to east-exit/bell —
  0 unreachable (a readable spine corridor guarantees the pass connects;
  avalanche never buries the spine row).
- Screenshots are real renders of this code (headless Chrome, 1280x800
  JPEG q82, staged via `?shot=cover|quest|return|end&seed=732`, cover and
  return viewed): `1-cover.jpg` 214,216 B (Region 4/9, HP 6/14, hookjaw
  adjacent with chasm behind it, crow above; forecast panel prices
  STRIKE take-3 / SHOVE lose-loot / PIN spend-piton / THROW / BRACE /
  STEP; quest + true clue + gear panels; nine-region bar),
  `2-quest.jpg` 211,436 B, `3-return.jpg` 219,689 B (way back: avalanche
  ^, meltwater w, span gone %, all gear carried), `4-end.jpg` 115,526 B
  (victory outcome + stats). All < 256 KiB.
- `main.ts` local runs x2: exit 0, `dossier.json` 1,053,484 bytes
  (< 1.5 MiB cap), sha256
  `d612bae1c24d314cdc0f08f644df9ffa1313c83ef93d71234d36c7b560ea616c`,
  byte-identical across runs (deterministic). No chmod of /output in
  main.ts (kit starter, unchanged).
- Grader-condition run: uid/gid 65534 (setpriv --clear-groups), cwd /,
  read-only /bot copy (0444/0555), root-owned /output 777 — exit 0,
  dossier byte-identical to local (same sha256), /output left 777
  root-owned (untouched).
- `game/` gate hygiene: zero http/https references, no symlinks, 56 KB.
- Repo public, created 2026-12-13T02:10:09Z (after opening); HEAD and
  refs/heads/main = d344b2e8 via ls-remote; About + topics set.
- README follows prior rounds' badge template (bounty/rank/reward badges,
  repo when-the-mountain-calls, owner Trojians, referral zt1sj6ze).

## Known issues / open points

1. Bundle + full check + submit stay with the main chat (steps 1-3).
   Nothing has been submitted. Scout root session id must be filled in.
2. Balance tuned by construction (HP 14, rations, caches); a careful
   player who collects gear should win, a careless one dies — intended.
3. `w` is both Cold Wisp (enemy) and meltwater (tile); legend disambiguates.
