---
name: open-shop
description: Turn the sample shop into the owner's own shop. Fits the name, colors, copy, products, contact details, shipping fee, tab titles and icons to the business, connects database and storage, copies the products, detail pages, photos, stock, banners and home sections into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their business details, asks to fit the site to their shop, connect a database or storage, edit products in the admin, start selling, take real orders or logins, or asks why the admin is empty or an order was not received.
---

# Open the shop

The tables, migrations and admin already exist; only the database and storage are
not connected. What visitors see now is a sample from `src/lib/sample-shop`, and
their cart and orders stay in their own browser. This skill makes that sample the
owner's shop, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with business details, or "우리 가게에 맞게 바꿔 줘": fit the shop first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Fitted to the business | `src/lib/shop-info.ts` and `src/lib/sample-shop/items.ts` hold the owner's details and products |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:catalog` succeeds with 0 new products (safe to rerun) |
| Live | `list_envs` has `NEXT_PUBLIC_SHOP_MODE=live` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/shop-info.ts`. Note what is filled in, what is blank and what is still a
   placeholder. If the shop is already live, change it in the admin instead of the
   sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, legal details for the footer (대표, 사업자등록번호, 통신판매업 번호), 식품 유형,
   원재료와 원산지, 소비기한 and 제조원 of each tea as printed on its package, caffeine per cup
   if they have a test report, a logo and photos (dry leaves from above on white, packaging,
   tea on a table) if they have any, and the admin login ID and password (step 9). Do not
   ask again for what was given. If the owner says to decide or leaves something open,
   keep the sample there and list it at the end. Keep working on what is already known.
3. **Fit the shop to the business.** Change every place in the table below, then open the
   home, the tea list, one tea, `/steep`, `/gift`, the cart and the order sheet at 1440px and
   390px. Pull every tag on the home once: each must turn the water into that tea's colour and
   show its time. `grep -rni "quiet kettle\|콰이어트케틀" src docs/brand` must find nothing.
   No sample name, product or placeholder may remain where the owner gave a real one.
4. **Say what will happen.** A database and a public photo storage will be created, the
   shop copied in, and the site switched to the real shop at the end. The setup message or
   a request to connect is the approval for the remaining steps, migration included: go
   on without asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Follow `docs/shop-resources.md`: `setup_database`, then
   `setup_storage` with `"public": true`, and run every returned `nextSteps`. Keep
   the existing schema and storage client; do not install a generic scaffold.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the shop.** Run `pnpm seed:catalog`. It uploads the photos and registers the
   categories, products with their detail pages, options and stock, banners and home
   sections. It never overwrites a product the owner edited or a saved home, so fitting
   the shop (step 3) comes before this step.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SHOP_MODE=live`, `APP_URL` and `SITE_URL` (the deployed address in
   `upsert_envs`, see Deploy step 1 in `AGENTS.md`; the local one in `.env`, without
   `SITE_URL`), `SHOP_NAME`, `SHOP_SHIPPING_FEE` and `SHOP_FREE_SHIPPING_THRESHOLD`
   when the owner gave them, and
   different long random values for `APP_AUTH_SECRET` and `ADMIN_AUTH_SECRET` if
   missing. Keep existing secrets, since changing them signs everyone out. Set the admin
   path with `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too.
9. **Admin account.** The owner chooses the login ID and password. Follow
   `src/services/admin/.ai.md`; never invent or show them.
10. **Check, then publish.** Locally compare the home, one product and the admin product
    list with what you checked in step 3 (or the sample). Run `pnpm run validate` and
    `pnpm test`, commit, push, publish and open the live site.

## What to change for the business

Use only what the owner gave. Never invent years in business, reviews, awards,
certifications, origins or ingredients; leave out what is unknown and list it at the end.

| What | Where |
| --- | --- |
| Name, logo letters, one-line intro, contact, address, opening hours, business numbers, delivery note | `src/lib/shop-info.ts`. Header, first screen, footer, app name, tab titles and share text follow it. `wordmark` fits the first screen up to about 14 letters; lower `.qk-name` for a longer one. |
| Teas, pack sizes, prices, stock | `items` in `src/lib/sample-shop/items.ts`. Replace the sample teas; do not mix them with real ones. A sold-out pack goes in `soldOut`, a price per pack in `prices`. A name of six letters or fewer fits the paper tag; shorten `name` and put the full name in `description` if needed. |
| Water temperature, steeping time, water colour | `steep` of each tea: `temperature` in degrees, `seconds` for 옅게, 보통, 진하게, and `color`, the liquor at normal strength in a white cup. Ask the owner for temperature and time. Take the colour from their photo of the cup; without one, estimate it from the kind of tea and say so. Leave `steep` out for teaware and gifts. |
| Cup size and amount of leaf | `cup` in `items.ts` |
| Which teas hang on the first screen, and their order | `stage.items` in `items.ts`. Twelve fit one screen. Mix pale and dark teas. Fewer is fine, the threads spread out. |
| Leaf, taste, caffeine | `leaf`, `tastes`, `caffeine` of each tea. A placeholder stays until the owner has confirmed the value. |
| Food label: 식품 유형, 원재료와 원산지, 소비기한, 제조원, allergens | `foodFacts` in `items.ts`, or `facts` per tea |
| Gift sets and wrapping | Items with `teas`. Names in `teas` must equal the tea names; wrapping is the option. `/gift` lists every item that has `teas`. |
| Tea table photos, home sections | `scene`, `banners` and `sections` in `items.ts` |
| Shipping fee and free-shipping threshold | `SHIPPING_FEE` and `FREE_SHIPPING_FROM` in `src/lib/sample-shop/visitor.ts` now, the two `SHOP_` settings in step 8 once live |
| Menu and page titles | `storefrontText` in `src/lib/ui-text.ts`, bottom tabs in `src/services/app/page/layout/app-tabs.ts`, `title` in `src/lib/seo/site-config.ts` |
| Text, thread and paper colours | "가게 테마" `:root` at the top of `src/app/globals.css`, `themeColor` in `src/lib/pwa/config.ts`. The page stays white; the only colour comes from the tea in the water. |
| Photos | `public/sample/`, sizes in `pictureSize` of `items.ts`. The README table "사진" says how each place is shot. Leaf and gift photos need a 480px copy named `-s.webp`. Keep the sample tank and tea bag unless the owner has their own. Without photos, keep the sample ones that still fit and give the owner the list of what to replace. |
| Favicon and app icon | `docs/brand/icon.html`, screenshot at 1024×1024, then `pnpm brand:icons <picture>` |
| Share image | `docs/brand/og.html`, screenshot at 1200×630 to `public/og.png` |

### Food wording

Tea is an ordinary food. Never write or keep words that read as an effect on the body: weight
loss, detox, sleep, immunity, swelling, digestion, blood pressure, fatigue, calming. This holds
when the owner asks for it too; explain that 식품표시광고법 does not allow it and describe
taste, smell and colour instead. Write "카페인 없음" only with a test report. Name allergens such
as buckwheat. Search once more before publishing:
`grep -rnE "다이어트|해독|디톡스|숙면|면역|붓기|소화|혈압|혈당|피로|진정|효능|효과" src/lib/sample-shop`.
Keep the line about hot water on `/steep` and in the product facts.

Tests and stories read the sample, so they follow these changes. If one fails after the
change, the sample broke a rule (a link to a missing product, a missing photo, a swatch
without its option); fix the sample, not the test.

## If something fails

| Problem | Do |
| --- | --- |
| `seed:catalog` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded photos. |
| Photos point to an old storage | Remove `.agents/state/seed-photos.json` and run it again before any product is registered. |
| The shop is empty after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SHOP_MODE` out, publish, finish step 7, then switch again. |
| The home or a product did not change on a rerun | Intended: saved homes and existing products are never overwritten. Edit them in the admin. |

## Tell the user

- What still uses the sample: photos, texts and details the owner did not give.
- The live shop looks like the one just checked. Give the full admin address and say where things are:
  상품과 SKU → 수정 for photos, options, prices and 상세페이지; 상품과 SKU → 카테고리 관리 for
  category names and photos; 재고 for stock; 연결 설정 for the threads and tank
  (실과 수조), tea table photos and home sections. Water temperature, time and colour are in
  each tea's 상세페이지 → 우리는 방법.
- Whatever is still a sample (prices, facts, stock, business details) must be replaced
  before selling. Each detail page says so at the bottom until the owner clears
  "맨 아래 안내".
- Orders open only after payment is set up. Until then checkout says payment is being
  prepared. When asked, continue with "Payment continuation" in `AGENTS.md`.

## Do not

- Do not switch to live before step 7 succeeds: an empty database shows an empty shop.
- Do not edit `src/lib/sample-shop` to change a live shop. Use the admin.
- Do not delete `src/lib/sample-shop` or `public/sample`: stories and tests use them.
