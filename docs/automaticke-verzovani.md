# Automatické verzování a deploy

Patička (`src/lib/component/Footer.svelte`) skládá text `core` + `PUBLIC_VERSION`. Verze není zapsaná jako literál v souboru.

Lokální skripty v `package.json`:

- `npm run dev` nastaví `PUBLIC_VERSION=1.1.0-local`, patička ukáže `core1.1.0-local`
- `npm run build` nastaví `PUBLIC_VERSION=1.1.0`, patička ukáže `core1.1.0`

Číslo `1.1.0` je dnešní `version` v `package.json`. Workflow ho při release zvýší.

Krok „Update footer“ v `.github/workflows/release.yml` a `dev-deploy.yml` pořád hledá v `Footer.svelte` řetězec `core` a číslo verze. Ten řetězec v souboru není, sed ho tedy nepřepíše. Verzi do buildu dostane až proměnná `PUBLIC_VERSION`, pokud ji Vercel při buildu opravdu dostane. Samotný zápis do `$GITHUB_ENV` uvnitř GitHub Actions se do Vercel buildu sám nepřenese.

## Komponenty řešení

### 1. GitHub Actions Workflow
- **Soubor**: `.github/workflows/release.yml`
- **Funkce**: Automatické zvýšení verze při push do main větve
- **Proces**:
  1. Zvýší verzi v `package.json` pomocí `npm-bump`
  2. Složí `verze-hash` (např. `1.1.1-a1b2c3d`)
  3. Krok se sedem v `Footer.svelte` dnes nic nepřepíše
  4. Curl požádá Vercel o deploy

### 2. Development Workflow
- **Soubor**: `.github/workflows/dev-deploy.yml`
- **Funkce**: Deploy bez zvýšení verze pro development větve
- **Proces**:
  1. Složí `verze-dev-hash`
  2. Krok se sedem v patičce dnes nic nepřepíše
  3. Curl požádá Vercel o deploy

### 3. Manuální Release Workflow
- **Soubor**: `.github/workflows/manual-release.yml`
- **Funkce**: Manuální spuštění release s výběrem typu verze
- **Přístup**: GitHub Actions → Manual Release → Run workflow

### 4. Konfigurace prostředí
- **SvelteKit**: Nastaveno pro načítání `PUBLIC_` proměnných
- **Lokální build**: `package.json` nastaví `PUBLIC_VERSION` přes `cross-env`
- **Footer**: vypíše `core` a hodnotu `import.meta.env.PUBLIC_VERSION`

## Nastavení GitHub Secrets

V GitHub repozitáři nastavte následující secrets:

### Povinné secrets:
- `VERCEL_TOKEN` - Token z Vercel Dashboard

### Povinné variables:
- `VERCEL_PROJECT_ID` - ID projektu z Vercel (najdete v nastavení projektu)

### Automatické:
- `GITHUB_TOKEN` - Poskytuje GitHub automaticky

## Jak to funguje

### Produkční workflow (main větev):
1. Push do `main` spustí `.github/workflows/release.yml`
2. `npm-bump` zvýší patch v `package.json` (např. 1.1.0 → 1.1.1), otaguje a pushne
3. Workflow složí `VERSION-hash` a curl požádá Vercel o deploy
4. Patička ukáže `core` + hodnotu `PUBLIC_VERSION` z buildu, ne text přepsaný sedem

### Development workflow (develop/dev větev):
1. Push do `develop` nebo `dev` spustí `dev-deploy.yml`
2. Verze v `package.json` se nezvýší
3. Sestaví se řetězec `version-dev-hash` a curl požádá Vercel o deploy

### Lokální vývoj:
- `npm run dev` → `core1.1.0-local`
- `npm run build` → `core1.1.0`
- Skript `build:dev` v `package.json` není

## Výhody tohoto řešení

- Verze v `package.json` se na `main` zvýší bez lokálního gitu u vývojáře
- Patička čte build-time proměnnou, ne text commitnutý sedem
- Deploy na Vercel spouští curl ve workflow, ne jen push nové verze

## Troubleshooting

### Workflow se nespustí
- Zkontrolujte, že pushujete do `main` větve
- Ověřte, že máte nastavené všechny required secrets

### Verze se nezobrazuje
- Zkontrolujte, že `PUBLIC_VERSION` je nastaveno v build procesu
- Ověřte, že Footer komponenta používá `{version}` proměnnou

### Deploy se nespustí
- Zkontrolujte `VERCEL_TOKEN` secret a `VERCEL_PROJECT_ID` variable
- Ověřte, že máte správná oprávnění v Vercel projektu 