---
name: price-hunter
description: Exhaustive product price and delivery comparison for purchases shipped to Brazil. Use this skill whenever the user wants to find, compare, or buy a physical product, sends a product link, photo, or screenshot with buying intent, or says things like "acha mais barato", "compara preço", "quero comprar", "onde compro", "vale a pena?", "procura esse produto", "tem cupom?", "cupom de desconto", "find this cheaper", or mentions shopping on Amazon, Mercado Livre, Shopee, AliExpress, Magalu, KaBuM, or Google Shopping. Also trigger when the user asks for product recommendations or alternatives to something they are considering buying. The skill searches all major platforms by text AND by image, defuses variant-price traps, applies coupons, computes true landed cost to the user's address, finds better alternatives, and stages ready-to-buy carts in the browser.
---

# Price Hunter

Turn "I want this product" into two staged, ready-to-pay carts: the cheapest total and the fastest delivery. This replaces work people do manually and hate: exhaustively hunting the same product across platforms (and within the same platform), clicking into every listing to discover the real variant price, applying the coupons that actually work, and computing true landed cost. Be more thorough than a human would have patience for — that is the entire point of delegating this.

## Setup (first run)

This skill needs a shipping destination to quote freight and delivery times. Ask the user once for their **postal code (CEP) and full address**, then reuse it for the rest of the session. If the user keeps a personal-context file (CLAUDE.md, memory, or similar), offer to store the address there so future runs skip this step.

Everything below assumes: destination in Brazil, prices in BRL, browsing through the user's own logged-in browser.

## Ground rules

- **Landed cost is the only cost.** Item + shipping + import taxes + mandatory fees. A R$45 item with R$28 shipping loses to a R$60 item with free shipping. Rank by total, always.
- **Net price after coupons is the real price.** Actively hunt and apply every discount that legitimately applies: Shopee free-shipping and store coupons (open "Selecione Cupom" at checkout — free-shipping vouchers often exist but are NOT applied automatically), Mercado Livre cupons, AliExpress coins and promo codes, membership pricing, plus codes published on Brazilian coupon and deal sites (Phase 3b). Rank by the checkout total with the best valid coupon combination applied, and record which coupon was used — they expire within hours or days. A discount only counts once it is visibly applied to the total.
- **Browser first.** Work through the user's own browser session (a browser-control tool such as Claude in Chrome). Their accounts, saved addresses, and member pricing (Prime, Meli+, vouchers) only appear there. Plain HTTP fetching and scraping do not work on these marketplaces: they block bots and render prices with JavaScript. Web search is still useful for reviews and alternatives research.
- **Never complete a purchase.** Stage checkout up to the final review page and stop before any pay/place-order button. Purchases happen only with the user's explicit go-ahead in the conversation.
- **Every listed price is bait until verified.** See Phase 3.

## Phase 1 — Lock the target

Establish exactly what is being bought before searching:

- **From a link**: open it, capture title, brand/model, the exact variant (color, size, capacity, voltage/plug type, kit contents), current price, and the main product images. Save at least one image — it is the key for image search later.
- **From a photo/screenshot**: use the image directly as the search key; extract any visible brand, model number, or distinguishing features.
- **From a description**: form 2-3 search phrasings (Portuguese + English + model/SKU number if known). Generic imported products often have no consistent name, which is exactly why image search matters.

Ask at most one clarifying question, and only when the answer changes the search (ambiguous variant, quantity, or whether brand flexibility is acceptable). Otherwise proceed with the sensible assumption and state it in the final report. Speed beats perfect scoping; the user will correct course.

## Phase 2 — Sweep every platform, by text AND by image

Search all of these. Do not skip a platform because early results look good — the whole value is exhaustiveness.

**Amazon.com.br** — text search with each phrasing. Note sold-by/shipped-by (Amazon vs marketplace seller), Prime delivery estimate, and whether a cheaper offer hides under "outras opções de compra". Check that the account's default delivery address matches the target destination before trusting any delivery estimate.

**Mercado Livre** — text search; sort by price; note the Full badge (fast delivery), frete grátis thresholds, seller reputation (MercadoLíder, thermometer), and "Loja oficial" status. On a catalog product page, open "outras opções de compra": the same item is often sold by several sellers at very different prices and delivery speeds.

**Shopee** — text search AND image search (camera icon in the search bar). The same item is typically listed by dozens of sellers at wildly different prices; image search inside Shopee finds identical listings the text search misses. Prefer sellers shipping from inside the country, and near the user's state when speed matters.

**AliExpress** — text search AND image search (camera icon). Check "ships from Brazil" listings separately from China listings: local-warehouse stock arrives in days instead of weeks and skips checkout surprises. For China listings, the price shown pre-checkout excludes Brazilian import tax (Remessa Conforme) — the checkout total is the only real number. Note the Choice badge (bundled shipping/faster handling) and coins/code discounts if reliably applicable.

**Google Shopping + Google Lens** — the net that catches everything else: Magalu, Casas Bahia, Americanas, KaBuM, Fast Shop, Shein, TikTok Shop, niche stores. Run the text query on Google Shopping, then run Google Lens on the saved product image. Lens is the single best tool for unbranded imports — sellers reuse the exact same photos across platforms even when titles differ completely. Follow promising hits through to the actual store and treat them like any other candidate (verify price + shipping to the postal code).

**In-platform duplicate hunt**: for the best 1-2 candidates on Shopee and AliExpress, run their internal image search on that listing's own photo. This frequently surfaces the same product from another seller 20-40% cheaper.

**Candidate bar** — collect up to 5-8 credible candidates per platform, discarding: wrong variants, "a partir de" teaser prices, sellers with poor ratings or very few sales, and prices too good to be true from accounts with no review history (scam/counterfeit pattern). Record seller trust signals (rating, units sold, review count, reviews with photos, official-store badges) — they go in the final table.

## Phase 3 — Verify real prices (the trap-busting step)

This phase exists because listing pages lie. Known traps:

1. **The variant trap (Shopee/AliExpress especially)**: the grid shows the price of the cheapest variation — a sticker, a cable, the wrong color. Selecting the actual variant (color/config/plug) jumps the price, sometimes 2-5x. Therefore: open every finalist listing, select the exact variant and quantity, and only then read the price. Never carry a grid/list price into the comparison.
2. **Shipping flip**: cheap item + expensive freight. Always quote shipping to the user's postal code on the listing page.
3. **Checkout-only costs**: AliExpress import taxes and some fees appear only at checkout. For the top 3-4 candidates overall, add to cart and advance to the checkout/order-review page to read the true total. This cart-level total is the ground truth the final table reports. Remove non-champions from carts afterward to keep them clean.
4. **Coupon-inflated anchors and lazy checkouts**: fake strikethrough prices, and real vouchers that exist but do not apply themselves. At every checkout, open the coupon selector and apply the best valid coupon before reading the final total (seen in the wild: a listing advertising "frete grátis com cupom" still charged full shipping until the coupon was manually applied). Count a discount only after seeing it applied to the total.
5. **Sponsored placement**: ignore ranking position; sponsored ≠ cheap.
6. **Membership pricing**: logged-in prices (Prime, Meli+, marketplace member deals) are the correct ones — one more reason to browse in the user's own browser.

Capture for each finalist: final item price, shipping, taxes/fees, total, delivery estimate to the postal code, seller trust, and the direct URL to the exact variant.

## Phase 3b — External coupon hunt (local addition, 2026-12-03)

The store's own coupon selector misses codes published elsewhere. For the same top 3-4 finalists that get cart verification, look for codes outside the stores, then prove each one at checkout.

Where to look, in this order:

1. **Pelando** (pelando.com.br): community deals and coupons with votes and comments. The best signal is recent comments saying the code worked ("funcionou", "aplicou") or failed ("não funcionou", "expirou"). Search by store and by product/model.
2. **Promobit** (promobit.com.br) and **Gatry** (gatry.com): same idea. Promobit also shows price history: use it to expose fake "de R$X por R$Y" discounts and say so in the report.
3. **Cuponomia** (cuponomia.com.br) and **Méliuz** (meliuz.com.br): store coupon lists. Many entries are stale or generic ("até 10% off"), so treat them as leads only. Méliuz cashback needs activation through their link in the user's own account: mention it as an option with the % and conditions, never create an account or activate it for the user.
4. **The stores' own coupon pages**: Mercado Livre (mercadolivre.com.br/cupons), Amazon (amazon.com.br/cupons), the Shopee coupon center and store vouchers, AliExpress promo-code/coupon pages, and Magalu/KaBuM/Casas Bahia coupon banners. Collecting ("pegar"/"resgatar") a free coupon on the store's own page, in the user's logged-in account, is fine.
5. Web search for leftovers: "cupom [loja] [mês] [ano]", "cupom [produto] pelando".

Rules for external codes:

- Prefer codes posted or confirmed in the last ~7 days. Read the rules: minimum order, category, first purchase only, app only, payment method (Pix, a specific card), discount cap, and whether it stacks.
- **Prove it before counting it.** Type the code into the finalist's checkout coupon field and read the total. Applied → record the code, where it came from, the discount and the time. Rejected → record "testado, não aplicou" with the store's message, and drop it. An untested code never enters the ranking.
- Test at most ~5 codes per store and stop once one clearly wins. Do not hammer the field: stores can lock coupon entry.
- Stacking differs by store: Shopee and AliExpress often stack a platform code, a store voucher and a free-shipping voucher; Mercado Livre and Amazon usually take one coupon. Report the combination that was actually applied.
- Conditional discounts (first purchase, app only, Pix or a specific card) count in TOTAL only if the user confirmed the condition applies to them; otherwise list them as **condicional** with the condition and the would-be total.
- Skip anything behind a sign-up wall, a browser extension, a Telegram/WhatsApp group to join, or a form asking for personal data. Affiliate redirects from deal sites are normal; prefer opening the store directly and typing the code.

## Phase 4 — Better alternatives (parallel track)

People often search for a product without knowing what else exists. While verifying prices, research the category (a subagent with web search is ideal for this): reviews on Reddit, YouTube, and "melhor [categoria] [year]" roundups. Surface 2-4 alternatives that are better reviewed, better specified, or dramatically better value for the same use case.

Alternatives are deliverables, not footnotes. For each one: find an actual listing (not just a product name) and capture price, shipping, delivery estimate, seller trust, and the direct link, plus a one-line rationale (why it might beat the requested product) and its trade-off. They enter the main comparison table as rows marked **ALT**, competing on the same columns. Verify the most competitive alternative at finalist depth (variant + coupons + checkout total) if it plausibly beats the champions; listing-level verification is acceptable for the rest, flagged as "not cart-verified". If an alternative clearly dominates the requested product, say so bluntly before the user spends money.

## Phase 5 — Report + staged carts

Deliver a single table, ranked by landed total:

| # | Store / Seller | Product (exact variant) | Item | Frete | Taxes | Cupom (fonte) | TOTAL | Delivery | Trust | Link |
|---|----------------|-------------------------|------|-------|-------|---------------|-------|----------|-------|------|

- Mark **CHAMPION — price** (lowest total) and **CHAMPION — speed** (earliest arrival) rows.
- Include the alternatives from Phase 4 as **ALT** rows with every column filled (price, shipping, coupon-adjusted total, delivery, trust, link) plus the one-line why/trade-off; flag rows that are listing-verified only.
- Per row, note which coupon was applied and where it came from (e.g. "frete grátis com cupom (Shopee)", "BLACK15 (Pelando, testado 14:32)"), so the total is reproducible at purchase time.
- Below the table, list the codes tested that did NOT apply, and any **condicional** discounts with their condition, so the user does not waste time retrying them.
- Add short notes on trade-offs, e.g. "cheapest is 30-40 days from China; R$14 more gets it Thursday via local fulfillment".
- State the timestamp of the quotes — marketplace prices, coupons, and flash vouchers expire within hours.

Then stage the carts:

1. **Price champion**: open the exact variant listing in the browser, add to cart with correct variant and quantity, select/confirm the delivery address, apply the counted vouchers, and advance to the final order-review page. Stop there.
2. **Speed champion**: same, in a separate tab (skip if it is the same listing).
3. Leave both tabs open and tell the user which tab is which and the exact total each will charge. They click the final button themselves, or say "go ahead" — only then complete the order.

## Bounds and judgment

- Be exhaustive in the sweep, selective in verification: deep-verify (cart-level) only the credible top 3-4 overall. Verifying twenty listings wastes the time this skill exists to save.
- If a platform throws a login or verification challenge, hand it to the user rather than guessing. If a platform is fully unusable, note it in the report rather than silently skipping it.
- If quantity > 1, re-check totals: lot pricing and per-unit shipping regularly change the winner.
- Report in the language the user wrote in; keep product names as listed. All totals in R$.

## Adapting to other countries

The workflow is country-agnostic; only the platform list and tax rules are local. To adapt: swap the marketplaces for the local equivalents (e.g. Amazon + eBay + Walmart + Temu in the US; Amazon + Allegro + AliExpress in Poland), replace the Brazilian import-tax note with the local one, and change the currency. Phases 1, 3, 4 and 5 stay exactly as they are — the variant trap, the coupon trap, and the shipping flip are universal.
