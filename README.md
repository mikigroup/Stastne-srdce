# Šťastné srdce

Zákaznický web pro objednávání jídel. Vzhled, texty a e-maily této značky jsou v tomto repozitáři. Session, členství v tenantu a zápis objednávky jdou přes balíčky platformy Malý Leo.

Administrace není v tomto projektu. Cesta `/admin` se přesměruje na [app.malyleo.cz](https://app.malyleo.cz).

## Sdílené jádro

Závislosti v `package.json`:

- `@malyleo/eshop-hooks` — `src/hooks.server.ts` volá `createEshopHandle` s pevným `PUBLIC_TENANT`
- `@malyleo/eshop-auth` — guard registrace, obnova účtu po přihlášení, založení profilu
- `@malyleo/eshop-core` — `placeCustomerOrder` a typy `Database`

Balíčky jsou z `../malyleo-eshop-platform/packages`. Stejné jádro používá storefront a šablona. Ty tenanta berou podle domény, tento web má tenanta daného proměnnou.

`src/lib/types/database.types.ts` jen reexportuje typy z `@malyleo/eshop-core`.

## Objednávka

Akce `sendOrder` v `src/routes/kosik/+page.server.ts` nejdřív zkontroluje přihlášení, úplnost registrace a případný čas vyzvednutí. Pak zavolá `placeCustomerOrder`.

Modul zapíše objednávku přes `create_order_with_items1`. Kód dopravy bere z profilu (`delivery_method`), cenu podle nastavení metody a do `total_price` dává jídla plus dopravu. Když je doprava větší než 0, uloží snímek `snapshot_order_shipping_price`. Hostovské objednávky jsou vypnuté.

Potvrzovací e-mail zákazníkovi skládá tento web (`sendCustomerMail`). Insert do `orders` zároveň spouští databázový webhook v administraci. Kontrakt databáze je v [MALYLEO_DB_HANDOFF.md](MALYLEO_DB_HANDOFF.md).

## Session

Hook na každý request vezme claims jednou. Účet z jiného tenanta se odhlásí lokálně. Pozastavený účet se žádostí o smazání se odhlásí a dostane `accountDeletionPending`. Obnova účtu běží až po úspěšném přihlášení, dokud je `data_deletion_scheduled` v budoucnosti. Na dokončení registrace se posílá jen stav `pending`. Stránka `/profile` zůstává otevřená.

## Stránky

Veřejný web: `/`, `/obedy`, `/kosik`, `/kontakt`, `/alergeny`, `/cenik`, `/kdo-jsme`, `/gdpr`, `/obchodni-podminky`, `/haccp`, `/poradna`, `/prednasky-a-kurzy` a stránky týmu.

Účet: `/auth/login`, `/auth/signup`, `/auth/signup/complete`, `/auth/forgot`, `/auth/reset`, `/auth/reactivate`, `/auth/callback`, `/auth/confirm`, `/profile`, `/thankyou`.

## Technologie

SvelteKit 2, Svelte 5, TypeScript, Tailwind CSS, DaisyUI, Supabase (`supabase-js` 2.119, `@supabase/ssr` 0.12), Nodemailer, reCAPTCHA v3, Vercel.

## Vývoj

Vedle tohoto repozitáře musí být `malyleo-eshop-platform`, protože balíčky jsou napojené přes `file:`.

```bash
npm install
npm run dev
```

Vývojový server je na portu 5173. Lokální verze v patičce je `core` + `PUBLIC_VERSION` (`1.1.0-local`).

Potřebné proměnné:

- `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `PUBLIC_TENANT`
- `PRIVATE_SBUrl`, `PRIVATE_ServiceKey`
- `PUBLIC_RECAPTCHA_SITE_KEY`, `PRIVATE_RECAPTCHA_SECRET_KEY`
- `PUBLIC_GOOGLE_MAPS_API_KEY`
- `PRIVATE_seznam_key` jako záloha SMTP, když tenant nemá vlastní poštu

## Další dokumenty

- [MALYLEO_DB_HANDOFF.md](MALYLEO_DB_HANDOFF.md) — sdílená databáze a zápis objednávky
- [ReadMe_DB.md](ReadMe_DB.md) — tabulky, které tento web používá
- [README_multi_tenant.md](README_multi_tenant.md) — proč je tenant v tomto webu pevný
- [README_admin_centralization.md](README_admin_centralization.md) — kam zmizela administrace
- [docs/automaticke-verzovani.md](docs/automaticke-verzovani.md)
- [docs/bot-protection.md](docs/bot-protection.md)
