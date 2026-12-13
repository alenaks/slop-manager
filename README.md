# Slop Manager

A small browser game about keeping AI requests moving. Reassign machines between models, keep the queues from filling up, and meet ten nerdy sloth personalities, each with one signature accessory and computing hardware growing from bits to AI accelerators.

Ten levels with one progression. Level 1 is currently a finite-workload prototype; levels 2–10 retain the original 45-second survival rules. Request Lab lets you build your own traffic scenario and watch model traffic and its total live.

## Play

https://slopmanager.dev/

The game is public and requires no account or installation. You can also open `index.html` directly in a browser. The complete game and favicon are contained in that file.

## Deployments

Cloudflare Pages project: `slop-manager`.

- Repository: `alenaks/slop-manager`.
- Production branch: `main`; automatic production deployments are enabled.
- Framework: None.
- Build command: blank (plain static HTML).
- Build output directory: `.` (repository root).
- Custom domain: `slopmanager.dev`; Cloudflare manages DNS and HTTPS.
- Cloudflare Web Analytics: enabled through Pages > Metrics, automatically injected during deployment.
- Static hosting only; no Pages Functions, databases, Workers bindings, or paid add-ons are needed.

For future updates, edit `index.html`, commit, and push to `main`. Cloudflare builds and publishes the new version automatically. Inspect deployment status and roll back if needed in Workers & Pages > slop-manager > Deployments.

The original GitHub Pages site at https://alenaks.github.io/slop-manager/ remains available. Cloudflare's default project hostname is https://slop-manager.pages.dev/.

## Saved progress

Progress and Request Lab scenarios stay in browser local storage. Keep the existing `kir-traffic-levels-*` and `kir-request-lab-*` keys when updating the game. Deployments on the same origin preserve those saves. Browsers isolate storage by origin, so saves from GitHub Pages, pages.dev, local files, or a different browser do not automatically transfer to `slopmanager.dev`. Nothing in this deployment clears the previous saves.

## Chips and round upgrades

Winning level N earns 10 × N chips the first time its chip reward is claimed, then N chips on subsequent wins. Losses earn nothing. The wallet and reward claims save alongside existing local progress. Players with older saves can still claim their first chip reward for each level.

For levels 2–10, a spare machine starts at 8 + 2 × (N − 1) chips, increasing by 4 for each machine bought in the current round. Six extra queue slots start at 3 + (N − 1) chips, increasing by 2 for each upgrade to that model in the current round (up to 96 slots). Purchases are available before starting, while running, and while paused. They expire on restarting, replaying, switching levels, or reloading; spent chips are not refunded. Reset game clears both progress and the chip wallet. Request Lab remains independent of the campaign economy.

## Purchase regression checks

Run `node tests/chips.cjs`, `node tests/workload.cjs` and `node tests/utilization.cjs` (no dependencies). This covers rewards, repeat claims, prices, affordability, saved balances, round-only upgrades, queue limits, selection preservation, and stable purchase contents across repeated renders.

For browser verification, press and hold each purchase button for 200–350 ms before releasing, before starting and while running or paused. Each press must buy exactly once; also check Enter/Space, insufficient-balance messages, and dragging the new spare machine. The game must not rebuild a purchase button's contents on every animation render: replacing a pressed child can cancel a real click.

## Level 1: finite workload prototype

Serve all 180 requests without overflowing a queue. There is no time limit. The progress bar measures requests served, and victory waits for all queues and in-flight work to finish.

| Wave | Chat requests | Vision requests | Incoming requests per second (Chat / Vision) |
| --- | ---: | ---: | --- |
| 1 | 48 | 12 | 5.4 / 1.4 |
| 2 | 12 | 48 | 1.4 / 5.4 |
| 3 | 30 | 30 | 3.9 / 3.9 |

Each model stops receiving requests once its wave allocation is sent. The next wave starts when the current allocation has been sent and at most four requests remain queued or in service. This lets efficient play advance sooner, with some overlap. The last wave ends only after every request is served.

Every attempt starts with one machine per model, one spare, 24 queue slots per model, and a fresh 16-chip upgrade budget. There are no timed machine deliveries in this prototype. Machine processing stays at 0.45 seconds per request; assigning or moving a machine takes 0.45 seconds. Purchase prices use the existing level-1 formulas, but spending uses the attempt budget, never the saved reward wallet. Restarting, replaying, navigating away and back, or reloading restores the attempt budget and removes purchases. Pre-start purchases can be reset with Restart level without starting the simulation.

The completion screen shows time and chips spent, with separate fastest and cheapest successful records. These new records are stored separately from the old survival record in the existing save. Winning still grants the existing first-clear/replay chip rewards to the saved wallet for the rest of the campaign; unspent attempt budget does not become wallet currency. Old progress, rewards, and unlocks remain intact.

Simulation regression checks verify a zero-spend win, a faster purchased-machine win, exact request counts, reactive wave starts, draining, overflow, budget restoration, record persistence, and the original timed behavior outside this prototype.

## Utilization and capacity tracker

Utilization is incoming demand divided by ready assigned processing capacity, multiplied by 100. Every model shows its own current percentage. The sidebar shows aggregate utilization: total demand divided by total ready assigned capacity. Percentages are not capped: 243% means demand is 2.43 times available processing capacity. No demand and no capacity gives 0%; positive demand with no capacity gives infinity (∞%). Unassigned spare machines are excluded.

For example, Chat at 5.4 requests/s with one 0.45-second machine has 2.22 requests/s capacity and 243% utilization. Vision at 1.4 requests/s with the same capacity is at 63%. A second ready machine halves that model's utilization; buying an unassigned spare or adding queue slots does not. Reassignment warm-up temporarily removes a machine's ready capacity. Crossing 100% means incoming work outpaces processing; failure still occurs only when a new request cannot fit in a full queue.

Round utilization is integrated demand divided by integrated ready assigned capacity over simulation time. Per-model integrals are also recorded. It is capacity-weighted, not an unweighted average of model percentages, and pauses and the failure animation do not advance it. Measurements reset on each attempt. Both outcome screens report the round metric; failures also show the full model, its incoming rate, processing capacity and utilization frozen at overflow.

The sidebar chart compares total demand with ready assigned capacity in requests/s. Capacity changes in steps; coral shading marks aggregate overload. Fleet totals can hide one overloaded model, so model percentages remain visible beside each model. The per-model traffic chart sits below the model rows. Request Lab remains independent. Traffic batches still operate internally, but there is no wave label or wave counter to manage.
