# CLI: precedenti e packaging

Ricerca per #79 (mappa #75). Domanda: come fanno le CLI di librerie di componenti init, copia del sorgente (swizzle) e aggiunta di blocchi; come pubblicano il `bin`; cosa può fare una CLI di trama in un progetto consumatore. Vincolo: niente MCP, le integrazioni per agenti passano dalla CLI.

Fonti consultate il 2026-12-01. Ogni affermazione cita la fonte primaria.

## 1. shadcn CLI

### Packaging

- Il pacchetto `shadcn` (4.23.1) è **lo stesso pacchetto** della CLI e di una API programmatica: `"type": "module"`, `"exports": { ".": ... }`, `"bin": "./dist/index.js"`, `"engines": { "node": ">=20.18.1" }`, 32 dipendenze. [packages/shadcn/package.json](https://github.com/shadcn-ui/ui/blob/main/packages/shadcn/package.json), [registry npm](https://registry.npmjs.org/shadcn/latest)
- La logica di trasformazione e di registry sta in un pacchetto interno separato (`packages/registry`, importato come `@shadcn/registry/internal/...`). [packages/shadcn/src/commands/eject.ts](https://github.com/shadcn-ui/ui/blob/main/packages/shadcn/src/commands/eject.ts)

### Comandi

[docs/cli](https://ui.shadcn.com/docs/cli):

- `init` (alias `create`): "installs dependencies, adds the `cn` util and configures CSS variables for the project"; aggiunge `@import "shadcn/tailwind.css"` al CSS globale. Flag: `--template`, `--base` (base, radix, aria), `--preset`, `--defaults`, `--force`, `--cwd`, `--css-variables/--no-css-variables`, `--monorepo`, `--rtl`.
- `add`: componenti per nome, URL o path locale. Flag: `--yes`, `--overwrite`, `--all`, `--path`, `--dry-run`, `--diff [path]`, `--view [path]`.
- `view`, `search` (alias `list`, con `--query/--limit/--offset`), `build` (genera i JSON del registry in `public/r`), `docs`, `info`, `migrate`, `eject`, `mcp`. Diversi comandi hanno `--json`. [packages/shadcn/src/commands/](https://github.com/shadcn-ui/ui/tree/main/packages/shadcn/src/commands)
- `docs`: "get docs, api references and usage examples for components", con `--json`. [commands/docs.ts](https://github.com/shadcn-ui/ui/blob/main/packages/shadcn/src/commands/docs.ts)
- `eject`: "inline shadcn/tailwind.css and remove the shadcn dependency". Richiede `components.json`. [commands/eject.ts](https://github.com/shadcn-ui/ui/blob/main/packages/shadcn/src/commands/eject.ts)

### Integrazione con gli agenti senza MCP

La skill ufficiale si installa con `pnpm dlx skills add shadcn/ui`, si attiva quando trova `components.json` e lavora chiamando la CLI: `shadcn info --json` (framework, versione Tailwind, alias, componenti installati, path risolti), `shadcn docs` e `shadcn search` prima di generare codice. [docs/skills](https://ui.shadcn.com/docs/skills). È il precedente più vicino al vincolo di trama: l'agente legge la CLI in JSON, non un server MCP.

### `components.json`

[docs/components-json](https://ui.shadcn.com/docs/components-json):

- `style`, `tailwind.css` (path del CSS che importa Tailwind), `tailwind.baseColor`, `tailwind.cssVariables`, `tailwind.prefix`, `rsc` (aggiunge `use client`), `tsx`, `aliases` (`utils`, `components`, `ui`, `lib`, `hooks`), `registries` (namespace `@acme` → URL template con `{name}`, header, `${VAR}` dall'ambiente).
- Alcuni campi "can't be changed after initialization" (`style`, `baseColor`, `cssVariables`).
- Gli alias devono essere coperti da `compilerOptions.paths` in `tsconfig.json` o da `package.json#imports`; l'alias `ui` decide anche la cartella di installazione.

### Registry item

[docs/registry/registry-item-json](https://ui.shadcn.com/docs/registry/registry-item-json):

- `type`: `registry:ui` (componenti e primitive a file singolo), `registry:block` (multi-file), `registry:lib`, `registry:hook`, `registry:file`, `registry:page`, `registry:style`, `registry:theme`, `registry:base`, `registry:font`, `registry:item`.
- `files[]`: `path`, `type`, `target` facoltativo (obbligatorio per `registry:page` e `registry:file`); il `target` accetta segnaposto `@ui/`, `@components/`, `@lib/`, `@hooks/` risolti dagli alias.
- `dependencies` / `devDependencies` (npm, con `@version`), `registryDependencies` (altri item: nome, `@ns/item`, GitHub, URL, path).
- `cssVars` (`theme`, `light`, `dark`; `cssVars.theme` per Tailwind v4), `css` (regole `@layer`, `@utility`, `@keyframes`, `@plugin`), `docs` (messaggio mostrato all'installazione).

### Come riscrive gli import

[packages/registry/src/transformers/transform-import.ts](https://github.com/shadcn-ui/ui/blob/main/packages/registry/src/transformers/transform-import.ts):

- Il sorgente nel registry usa import canonici `@/...`. Il transformer (AST Babel, solo `.ts/.tsx`, non `.d.ts`) li riscrive con gli alias di `components.json`: `@/lib/utils` → `aliases.utils`; `@/components/ui/*` → `aliases.ui`; `@/components/*` → `aliases.components`; `@/hooks/*` → `aliases.hooks`; `@/registry/<style>/...` → componenti.
- Caso speciale: un `import { cn } from ".../lib/utils"` viene puntato su `aliases.utils`.
- Altri transformer nella stessa cartella: `transform-rsc` (`use client`), `transform-tw-prefix`, `transform-css-vars`, `transform-icons`, `transform-rtl`, `transform-aschild`. [packages/registry/src/transformers/](https://github.com/shadcn-ui/ui/tree/main/packages/registry/src/transformers)
- Import non locali (es. `@base-ui/react/...`) restano invariati.

### llms.txt di shadcn

[ui.shadcn.com/llms.txt](https://ui.shadcn.com/llms.txt): H1, blockquote di sintesi, sezioni H2 (Overview, Installation, Components con H3 per categoria, Registry, ...), voci `- [Nome](url): descrizione`. I link puntano alle pagine HTML, non a `.md`.

## 2. Docusaurus swizzle

[docs/swizzling](https://docusaurus.io/docs/swizzling), [docs/cli](https://docusaurus.io/docs/cli):

- Due modi: **eject** ("creating a copy of the original theme component", tutto da mantenere) e **wrap** (un wrapper attorno all'originale; consigliato perché c'è meno codice da mantenere).
- I file finiscono in `src/theme` del sito e prendono il posto di quelli del tema; si possono anche creare a mano.
- Livelli di sicurezza dichiarati dall'autore del tema: **safe** (API pubblica stabile dentro una major), **unsafe** (dettaglio interno, può rompersi in una minor), **forbidden** (la CLI rifiuta). Alcuni componenti sono safe da wrappare ma non da ejectare.
- Import: il wrapper risponde all'alias `@theme/X` e importa l'originale da `@theme-original/X`, evitando il loop.
- CLI: `docusaurus swizzle [themeName] [componentName] [siteDir]` con `--list`, `--eject`, `--wrap`, `--danger` (consente subito i componenti unsafe), `--typescript`, `--config`.
- Packaging: il `bin` `docusaurus` sta nel pacchetto `@docusaurus/core` (3.10.2), `"bin": {"docusaurus": "bin/docusaurus.mjs"}`, `"engines": {"node": ">=20.0"}`. [registry npm](https://registry.npmjs.org/@docusaurus/core/latest)

## 3. npm `bin`

- `bin` è una mappa comando → file; se c'è un solo eseguibile con il nome del pacchetto basta una stringa. I file devono iniziare con `#!/usr/bin/env node`. Su Windows npm crea un `.cmd`. [package.json#bin](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#bin)
- Con un pacchetto scoped e `bin` stringa, il nome del comando è il basename: `{"@robzepdev/trama": "..."}` diventa `trama`. [npm-normalize-package-bin](https://github.com/npm/npm-normalize-package-bin/blob/main/lib/index.js) (`normalizeString` usa `pkg.name`, `normalizeObject` ne prende il `basename`).
- `npx <pkg>` senza `--package`: se il `bin` ha una sola voce la esegue; se ne ha più di una esegue quella uguale al nome non scoped; altrimenti errore. [npx](https://docs.npmjs.com/cli/v11/commands/npx)
- `npm init <x>` esegue `create-<x>`; `npm init @usr/foo` esegue `@usr/create-foo`. [npm init](https://docs.npmjs.com/cli/v11/commands/npm-init)

## 4. llms.txt e output denso

- [llmstxt.org](https://llmstxt.org/): file Markdown in `/llms.txt` (o in un sottopath, vale il più specifico). Solo l'H1 è obbligatorio; poi blockquote di sintesi, eventuale riga `Base URL:`, dettagli, sezioni H2 con liste `[nome](url): note`. Le pagine utili agli agenti dovrebbero avere una copia Markdown allo stesso URL (`page.md` o `page.html.md`), scopribile con `<link rel="alternate" type="text/markdown">`. La versione attuale della pagina non menziona `llms-full.txt` né una sezione "Optional".
- **`--dense`**: non ho trovato nessuna CLI con un flag con questo nome. I precedenti hanno altri nomi:
  - DuckDB CLI, "agent mode": si attiva da solo se c'è una variabile d'ambiente di un agente (`CLAUDECODE`, `CURSOR_AGENT`, `GEMINI_CLI`), stdout non è un terminale e non c'è un flag di formato; forzabile con `-agent`/`-no-agent` o `DUCKDB_AGENT_MODE`. Tabelle Markdown senza padding ("25 to 65% smaller"), troncamento esplicito con marcatore, errori in JSON su stderr. [duckdb.org/2026/10/09/agent-mode](https://duckdb.org/2026/10/09/agent-mode)
  - shadcn: `--json` su `info`, `docs`, `preset`. [docs/cli](https://ui.shadcn.com/docs/cli)
  - Infracost: `--llm`, output in formato TOON. [infracost.io blog](https://www.infracost.io/blog/we-cut-claude-s-token-usage-79-by-redesigning-our-cli-for-agents) (post del produttore)

## 5. Cosa significa per trama

Stato attuale (repo): pacchetto ESM-only con tsdown `unbundle`, `engines.node >=24`, `files` senza `src/`, `styles.css` con `@source "./dist"`, docs per agenti in `dist/AGENTS.md` caricate dal consumatore con `@node_modules/@robzepdev/trama/dist/AGENTS.md` (README). I componenti importano solo `../lib/cn` (11 file) e `../lib/responsive` (2 file) più `@base-ui/react/*`.

### Packaging del bin: opzioni

| Opzione | Pro | Contro |
| --- | --- | --- |
| **A. `bin` nello stesso pacchetto** (`"bin": "./dist/cli.mjs"`, comando `trama`) | Come shadcn e Docusaurus. `npx @robzepdev/trama init` funziona (bin unico); la versione della CLI coincide con quella dei componenti e delle docs; una sola release changesets. | Le dipendenze della CLI (parser argomenti, prompt) finiscono a ogni consumatore, salvo usare solo `node:util.parseArgs` e `node:fs` (zero dipendenze). |
| **B. Pacchetto separato** (`@robzepdev/trama-cli` o `@robzepdev/create-trama` per `npm init @robzepdev/trama`) | Il runtime resta leggero. | Due pacchetti da versionare insieme; la CLI deve trovare la versione installata della libreria per leggerne i sorgenti e le docs. |

Raccomandazione della ricerca: A, senza dipendenze (`parseArgs` è stabile in Node 24), entry tsdown separata, shebang e `engines.node >=24` già presenti.

### `init` nel progetto consumatore

Cose che può fare, in ordine di rischio:

1. Aggiungere al CSS che importa Tailwind (shadcn: `tailwind.css` in `components.json`) `@import "@robzepdev/trama/styles.css";` e `@import "@robzepdev/trama/themes/<nome>.css";`, dopo `@import "tailwindcss"`. Idempotente: non duplica righe presenti.
2. Mettere `data-theme="<nome>"` sull'`<html>` del layout (Next `app/layout.tsx`, Vite `index.html`). Fragile da fare con un AST su framework diversi; alternativa: stampare la riga da aggiungere.
3. Aggiungere `@node_modules/@robzepdev/trama/dist/AGENTS.md` al `CLAUDE.md`/`AGENTS.md` (il blocco del README), se manca.
4. Scrivere un file di config (`trama.json`) solo se serve a `swizzle`/`add` (alias, path del CSS). shadcn lo fa e blocca alcuni campi dopo l'init; trama ne ha bisogno solo per gli alias.

Da imitare: `--dry-run`/`--diff` di `shadcn add`, `--yes` per gli agenti, `--cwd`.

### Swizzle in trama

- **Eject alla shadcn**: copia `src/components/<x>.tsx` nel progetto e riscrive `../lib/cn` e `../lib/responsive`. Le strade:
  - riscriverli verso l'export pubblico del pacchetto (`import { cn } from "@robzepdev/trama"`), ma oggi `src/index.ts` non esporta né `cn` né `classes`/`Responsive`: andrebbero resi pubblici. Nessun alias da configurare, il copiato segue gli aggiornamenti degli helper.
  - copiare anche gli helper e riscrivere verso un alias del consumatore (come `aliases.utils` di shadcn). Più autonomo, ma serve una config e la copia dei file in `lib/`.
- Serve il sorgente nel tarball: oggi `files` non contiene `src/`, e `dist` con `unbundle` è JS senza tipi inline. O si aggiunge `src/components` a `files`, o la CLI legge un registry JSON generato al build (come `shadcn build`).
- Tailwind: le classi del file copiato stanno nel progetto, quindi la scansione automatica di Tailwind v4 le trova; `@source "./dist"` serve solo per i componenti non copiati.
- **Wrap alla Docusaurus**: trama non ha un risolutore di alias come `@theme-original`, ma il "wrap" è già possibile importando il componente dal pacchetto e passando `className`/`render`. Un comando `swizzle --wrap` genererebbe solo un file che re-esporta: poco valore.
- Livelli safe/unsafe: utile segnare quali componenti sono adatti alla copia (es. quelli che dipendono da `responsive` hanno tabelle di classi da mantenere).

### `add` di blocchi

Il modello shadcn (`registry:block` multi-file con `target`, `dependencies`, `registryDependencies`, `docs`) è il precedente diretto. Per trama un registry locale nel pacchetto basta: niente namespace remoti.

### Output per agenti

- `llms.txt`: utile solo se le docs sono pubblicate su un sito (Storybook). Nel pacchetto, l'equivalente è già `dist/AGENTS.md` più le pagine per componente.
- `--dense`: non esiste come convenzione. Le scelte provate: `--json` (shadcn, la skill lo legge) e un modo agente automatico (DuckDB: variabile d'ambiente dell'agente + stdout non TTY). Per trama, un comando tipo `trama docs <componente>` con `--json` copre il bisogno senza MCP.

## Domande aperte

- `cn` e `classes` diventano API pubbliche (necessario per la variante "riscrivi verso il pacchetto")?
- `src/` nel tarball o registry JSON generato al build?
- L'`init` modifica il layout per `data-theme` o stampa solo le istruzioni?
