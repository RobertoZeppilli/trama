# Audit delle pulizie residue della v0

Ricerca per #77 (mappa #75). Stato del repo: `origin/main` a `78293ca` (2026-12-01). Solo audit: nessuna correzione.

Fonti: nota del vault `wiki/progetti/ui-library/ui-library.md` (sezione Lezioni, voci "Restano da fare"), retro `wiki/tai/retro-ui-library-spec-31.md` (sezione Residui), spec #31, commenti `shortcut:`, `package.json`, workflow in `.github/workflows/`, ricerca dei riferimenti con grep.

## Voci aperte

| # | Voce | Prova | Stato |
|---|---|---|---|
| 1 | `.storybook/vitest.setup.ts` e `setupFiles` | Il file c'è; `vitest.config.ts:17` e `:25` lo usano nei progetti `browser` e `storybook`. Attenzione: i `*.browser.test.tsx` usano `composeStories` (es. `button.browser.test.tsx:1`), che si appoggia a `setProjectAnnotations` per decorator e tema di `preview.tsx`. Prima di toglierlo dal progetto `browser` va verificato che i test restino verdi e tematizzati. | aperta (già nota) |
| 2 | Script `lint`/format | Nessuno script `lint` né `format` in `package.json`, nessun Prettier/ESLint fra le devDependencies. | aperta (già nota) |
| 3 | DESIGN.md riporta il ring rosso | `DESIGN.md:18` `brutalista-ring: "light-dark(oklch(0.55 0.22 28), …)"` e `DESIGN.md:207` lo dà come questione aperta; il tema invece l'ha già risolta: `themes/brutalista.css:23-24` ring blu `oklch(0.5 0.2 260)` col commento sul perché. | aperta (già nota) |
| 4 | `.impeccable/design.json` ha lo stesso ring rosso | Fallback `var(--ui-ring, oklch(0.55 0.22 28))` nelle righe 38 e 46: è il rosso del distruttivo. Va rigenerato insieme a DESIGN.md (`/impeccable document`). | aperta (nuova) |
| 5 | Frase del README superata | `README.md:28`: "The version in the markers and in the heading is bumped by hand". Dal commit `7158ddd` lo fa `version-packages` (`scripts/agents-block.ts`, commento in `release.yml`). La frase va corretta. | aperta (nuova, sostituisce la voce nota) |
| 6 | Generatore delle docs su API `unstable` di TypeScript 7 | `scripts/agent-docs.ts:4` `import { API, SymbolFlags } from "typescript/unstable/sync"`, con `typescript: ^7.0.2`: un minor può romperlo. Fissare la versione o passare all'API stabile quando c'è. | aperta (dalla retro) |
| 7 | Script mai usati | `build:docs` duplica il secondo passo di `build`; `lint:workflows` (actionlint) e `pack:check` non sono chiamati né dalla CI né da docs: grep su repo trova solo `package.json:34,40,41`. `pack:check` era un ripiego per il permesso negato a `pnpm pack` (retro). Togliere o mettere in CI (`lint:workflows` ha senso in `ci.yml`). | aperta (nuova) |
| 8 | Font dei temi non caricati in Storybook | `.storybook/main.ts` e `preview.tsx` non caricano font: Neon si vede in fallback `system-ui` (Lezioni, #45). Per la spec #31 (riga 74) i font li carica il consumatore, ma la vetrina pubblica su Pages è un consumatore. | aperta (dalla retro, da decidere) |
| 9 | `shortcut:` in `src/components/toast.tsx:7` | Un solo manager per istanza del modulo: due `ToastProvider` nella stessa pagina condividono i toast. Limite di prodotto da decidere prima della 1.0 (documentarlo o risolverlo). | aperta (debito dichiarato) |
| 10 | `shortcut:` in `scripts/release.ts:5` | Assume che il publish tagghi HEAD, vero per il merge di "Version packages". Va bene finché si rilascia solo da quella PR. | aperta, bassa priorità |

## Voci chiuse

| Voce | Prova | Stato |
|---|---|---|
| `src/probe.tsx` | Non è in `git ls-files` né nel worktree. | chiusa |
| `ts-morph` | Assente da `package.json` e dalle importazioni; il generatore usa l'API di TypeScript. | chiusa |
| `tailwindcss` in `peerDependencies` | `package.json`: `peerDependencies.tailwindcss: "^4"`, in `devDependencies` per lo sviluppo. | chiusa |
| Strumenti di sviluppo in `dependencies` | `dependencies` contiene solo `@base-ui/react`, `clsx`, `tailwind-merge`, tutti usati a runtime; Storybook, Vitest, Changesets, actionlint, Playwright, tsdown, TypeScript sono in `devDependencies`. | chiusa |
| Pages con sorgente "GitHub Actions" | Attivo (già noto); `storybook.yml` pubblica con `deploy-pages`. | chiusa |
| Versione nello snippet del README a mano | Automatizzata da `7158ddd`: `version-packages` lancia `scripts/agents-block.ts`, e `tests/agents-block.test.ts` controlla l'allineamento. Resta solo la frase superata (voce 5). | chiusa |
| Root senza `private: true` | La root è il pacchetto pubblicato `@robzepdev/trama`: `private: true` ne impedirebbe il publish. L'unico altro pacchetto del workspace, `examples/next/package.json`, ha già `"private": true`. | chiusa, non applicabile |
| File non referenziati | `button.contrast.fixture.tsx` è importato da `button.browser.test.tsx:3` (non è una story di proposito); `input.tsx` è esportato da `src/index.ts:27` e coperto da `field.stories.tsx:5`; `contract.json` è letto da `.storybook/contract.ts`, `docs/storybook/token-contract.tsx` e due test. Nessun file orfano trovato. | chiusa |
| Workflow inutilizzati | `ci.yml`, `release.yml`, `storybook.yml` hanno tutti un compito attivo. | chiusa |

## Fuori ambito ma notato

- `examples/next/package.json` tiene `@types/react` e `typescript` in `dependencies`. È privato e non si pubblica: innocuo.
