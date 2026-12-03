# Administrace

Správa menu, objednávek, zákazníků, textů a faktur je v [app.malyleo.cz](https://app.malyleo.cz). V tomto repozitáři nejsou routy `/admin`.

`createEshopHandle` dostává `adminAppUrl: "https://app.malyleo.cz"`. Požadavek na `/admin` se přesměruje tam.

Plán z ledna 2024 popisoval tenant switcher a admin routy uvnitř tohoto SvelteKit projektu. Ty soubory tu nejsou. Fakturoid, TanStack tabulky a WYSIWYG editor správy obsahu patří do administrační aplikace. Tento web z objednávky ukládá jen data, ze kterých si fakturu skládá administrativa.
