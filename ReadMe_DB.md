# Data, se kterými pracuje tento web

Typy tabulek jsou vygenerované v `@malyleo/eshop-core` a sem se dostanou reexportem z `src/lib/types/database.types.ts`. Ruční kopie schématu v tomto souboru už není.

Sdílená databáze, RLS a RPC jsou popsané v [MALYLEO_DB_HANDOFF.md](MALYLEO_DB_HANDOFF.md).

## Co web čte a zapisuje

- `profiles` — účet zákazníka, adresa, `delivery_method`, `pay_method`, stav registrace a pozastavení
- `tenant_members` — členství v tenantu `PUBLIC_TENANT`, role `customer`
- `texts` — texty úvodní stránky
- `site_settings` — veřejné klíče `general`, `appearance`, `contact`, `social`, `seo`; košík čte i `products` a `delivery`
- `menus`, `menu_versions`, `menu_variants` a vazby na alergeny a ingredience — jídelníček
- `allergens`, `ingredients`
- `orders`, `order_items` — zápis jen přes `placeCustomerOrder`

Samostatná tabulka `customers` se pro checkout nepoužívá. Údaje objednávky se berou z profilu.

## Objednávka

`placeCustomerOrder` v `@malyleo/eshop-core` volá `create_order_with_items1`. Číslo vzniká v `generate_order_number1` po tenantech. Starší `create_order_with_items` tento web nevolá.

`shipping_method` je kód z profilu (`own`, `reBox`, `delivery`, `menuBox`, případně další kód z nastavení). Prázdný kód objednávku zastaví. `total_price` je součet jídel a ceny dopravy. Když je doprava větší než 0, následuje `snapshot_order_shipping_price`, aby úprava položek v administraci dopravu nesmazala ani nezapočítala dvakrát.

Kapacita variant se kontroluje jen když `inventory.enabled` je zapnuté a `salesLimits.sellWithoutStockLimit` je `false`.
