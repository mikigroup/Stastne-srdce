# Tenant v tomto webu

Šťastné srdce je jeden obchod v sdílené databázi. Tenant se nehledá podle domény.

`src/hooks.server.ts` předá do `createEshopHandle` pevné `PUBLIC_TENANT`:

```ts
resolveTenant: { tenantId: PUBLIC_TENANT }
```

Hook tenanta načte service role klientem, nastaví `set_tenant_context` a do session pustí jen členy tohoto tenanta. Účet z jiného obchodu se odhlásí lokálně (`signOut({ scope: "local" })`).

Storefront a šablona Malý Leo berou tenanta podle hostname. To je v `@malyleo/eshop-hooks` volba `resolveTenant: "by-domain"`. Sem ta větev nepatří.

Izolace dat je v databázi: RLS přes `app_current_user_tenants()` a členství v `tenant_members`. Podrobnosti jsou v [MALYLEO_DB_HANDOFF.md](MALYLEO_DB_HANDOFF.md).

Plán z ledna 2024 počítal s jedním SvelteKit projektem, který by podle Host hlavičky obsluhoval víc domén a měl vlastní `/admin`. Ten plán tento repozitář neimplementuje.
