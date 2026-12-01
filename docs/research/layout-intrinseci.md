# Layout intrinseci: stato dell'arte con Tailwind 4

Ricerca per #78 (mappa #75). Alimenta #82 (set e API) e #85 (coda della spec).

**Domanda.** Quali layout intrinseci (che si adattano senza breakpoint) servono a trama, come li espongono le librerie esistenti, se si scrivono con le utility di Tailwind 4 e la scala `--spacing`, che supporto hanno nei browser. E se serve ancora un Box accanto a Stack e Card.

## In breve

- I layout utili sono pochi: **Grid** (colonne `auto-fit`), **Switcher** e **Sidebar** (da riga a colonna in base allo spazio, senza media query). Cluster, Center, Cover, Reel e Frame sono due o tre utility e non meritano un componente.
- Tutti si scrivono con utility di Tailwind 4 più qualche valore arbitrario (`grid-cols-[repeat(auto-fit,…)]`, `basis-[calc(…*999)]`). Non serve CSS proprio nel pacchetto: le stringhe letterali passano dal `dist` come le classi responsive di oggi (ADR 0002).
- Container queries e `:has()` sono nel core di Tailwind 4 (`@container`, `@md:`, `has-*`) e hanno circa il 96% di supporto globale. Il gap in flexbox, su cui si appoggiano tutti, è al 97%.
- **Box: no.** Nelle librerie che lo hanno serve a dare le utility come props a chi non ha Tailwind. In trama il consumatore ha già `className` con gli stessi token, e `render` per il polimorfismo.

## Supporto browser

| Funzione | Chrome/Edge | Firefox | Safari / iOS | Globale | Fonte |
|---|---|---|---|---|---|
| Container queries (size) | 106 | 110 | 16.0 | 96,0% | [caniuse](https://caniuse.com/css-container-queries) |
| `:has()` | 105 | 121 | 15.4 | 96,1% | [caniuse](https://caniuse.com/css-has) |
| `gap` in flexbox | 84 | 63 | 14.1 / 14.5 | 97,3% | [caniuse](https://caniuse.com/flexbox-gap) |

Il trucco `calc((soglia - 100%) * 999)` di Switcher e Sidebar usa solo flexbox e `calc()`, quindi ha il supporto del gap in flexbox.

## Layout per layout

Il CSS minimo di Stack, Sidebar e Switcher viene dalle pagine gratuite di Every Layout. Le altre pagine di Every Layout (Box, Center, Cluster, Grid, Cover, Reel, Frame, Container) sono a pagamento ([indice](https://every-layout.dev/layouts/)): per quelle il CSS di riferimento è quello open source di Bedrock Layout ([`packages/css/src/components`](https://github.com/Bedrock-Layouts/Bedrock/tree/main/packages/css/src/components)), che implementa gli stessi pattern.

| Layout | Problema | CSS minimo | Tailwind 4 + token | Nota per trama |
|---|---|---|---|---|
| **Stack** | spazio verticale costante fra figli | EL: `> * + * { margin-block-start }` ([EL](https://every-layout.dev/layouts/stack/)); Bedrock usa `flex-col` + `gap` | `flex flex-col gap-4` | già c'è (`src/components/stack.tsx`) |
| **Cluster** | elementi di larghezza diversa che vanno a capo, come parole | `flex; flex-wrap: wrap; gap` ([Bedrock inline-cluster](https://github.com/Bedrock-Layouts/Bedrock/blob/main/packages/css/src/components/inline-cluster.css)) | `flex flex-wrap gap-2` | già c'è: `<Stack direction="row" wrap="wrap">` |
| **Sidebar** | colonna stretta + colonna larga; si impilano quando il contenuto scende sotto una soglia | contenitore `flex; flex-wrap: wrap`; laterale `flex-basis: 20rem; flex-grow: 1`; contenuto `flex-basis: 0; flex-grow: 999; min-inline-size: 50%` ([EL](https://every-layout.dev/layouts/sidebar/)) | `flex flex-wrap gap-4`, figli `basis-64 grow` e `basis-0 grow-999 min-w-1/2` (o dal padre con `*:first:`/`*:last:`) | candidato |
| **Switcher** | N elementi in riga che passano tutti insieme in colonna sotto una soglia del contenitore | figli `flex-grow: 1; flex-basis: calc((var(--threshold) - 100%) * 999)`; limite di quantità con `:nth-last-child(n+5), :nth-last-child(n+5) ~ * { flex-basis: 100% }` ([EL](https://every-layout.dev/layouts/switcher/)) | `flex flex-wrap gap-4 *:grow *:basis-[calc((var(--threshold)-100%)*999)]` più la soglia come `[--threshold:…]`; il limite con `has-[>:nth-child(5)]:*:basis-full` | candidato |
| **Split** (Bedrock) | Sidebar a frazioni (`1/3`, `2/3`…) con `switchAt` | stesso trucco `*999` in CSS puro, soglia in `--switch-at` ([split.css](https://github.com/Bedrock-Layouts/Bedrock/blob/main/packages/css/src/components/split.css)) | come Sidebar | variante di Sidebar, non un componente a parte |
| **Grid** | griglia di elementi uguali con colonne quante ne entrano | `grid-template-columns: repeat(auto-fit, minmax(min(var(--min-item-width), 100%), 1fr))` ([Bedrock grid.css](https://github.com/Bedrock-Layouts/Bedrock/blob/main/packages/css/src/components/grid.css)) | `grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(var(--container-3xs),100%),1fr))]` | candidato; il `min(…, 100%)` evita l'overflow su contenitori stretti |
| **Center** | colonna di lettura centrata, con margini laterali | `box-sizing: content-box; max-inline-size; margin-inline: auto` ([Bedrock center.css](https://github.com/Bedrock-Layouts/Bedrock/blob/main/packages/css/src/components/center.css)) | `box-content mx-auto max-w-prose px-4` | utility, niente componente |
| **Cover** | elemento centrato in verticale con testa e piede | `flex-col; min-block-size`; centrale `margin-block: auto` ([cover.css](https://github.com/Bedrock-Layouts/Bedrock/blob/main/packages/css/src/components/cover.css)) | `flex flex-col min-h-svh` + `my-auto` sul figlio | utility |
| **Reel** | fila orizzontale scorrevole | `flex; overflow-x: auto; scroll-snap` ([reel.css](https://github.com/Bedrock-Layouts/Bedrock/blob/main/packages/css/src/components/reel.css)) | `flex gap-4 overflow-x-auto snap-x *:snap-start *:shrink-0` | utility |
| **Frame** | media ritagliato a un rapporto | `aspect-ratio; overflow: hidden`; figlio `object-fit: cover` ([frame.css](https://github.com/Bedrock-Layouts/Bedrock/blob/main/packages/css/src/components/frame.css)) | `aspect-video overflow-hidden *:size-full *:object-cover` | utility |
| **Imposter**, **Icon** | sovrapposizione centrata; icona allineata al testo | (a pagamento) | — | fuori: overlay e icone li coprono Dialog/Base UI e Button/Text |

### Container queries

Tailwind 4 le ha nel core ([docs](https://tailwindcss.com/docs/responsive-design#container-queries)): `@container` sul padre (equivale a `container-type: inline-size`), poi `@sm:`…`@7xl:` sul figlio, `@max-md:`, intervalli `@sm:@max-md:`, contenitori con nome `@container/main` + `@sm/main:`, soglie arbitrarie `@min-[475px]:`, unità `cqw`/`cqi`. Le soglie vengono dal namespace `--container-*` (da `--container-3xs: 16rem` a `--container-7xl: 80rem`), lo stesso di `max-w-*` ([theme](https://tailwindcss.com/docs/theme)).

Per trama sono l'alternativa esplicita ai layout intrinseci: invece di `{ initial: "column", md: "row" }` sul viewport, la stessa tabella di classi con `@md:` sul contenitore. Due vincoli:

- `container-type: inline-size` calcola la larghezza del contenitore ignorando i figli ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/container-type)): un contenitore che prende la larghezza dal contenuto (in una riga flex senza `grow`, in un `inline-block`) può collassare. Il contenitore deve avere una larghezza data dal contesto.
- Serve un antenato con `@container`. Mantine con `SimpleGrid type="container"` lo mette lui; trama dovrebbe deciderlo (il componente stesso, un wrapper, o il consumatore).

### `:has()`

In Tailwind 4: `has-*`, `has-[…]`, `group-has-*`, `peer-has-*`, più i varianti `*:` (figli diretti) e `nth-*`/`nth-last-*` ([docs](https://tailwindcss.com/docs/hover-focus-and-other-states)). Per i layout serve soprattutto alle quantity query: `has-[>:nth-child(5)]:*:basis-full` è il limite dello Switcher scritto dal padre in una classe sola. Nota dei docs: una utility sul figlio non vince sugli stili `*:` del padre, perché le regole dei figli vengono generate dopo con la stessa specificità.

### Token: `--spacing` e soglie

- I gap stanno sulla scala `--spacing` e seguono il tema: `gap-4` è `calc(var(--spacing) * 4)` ([functions](https://tailwindcss.com/docs/functions-and-directives)), e i temi di trama hanno `--spacing` diversi (`neon` 0.27rem, gli altri 0.25rem). Funziona già così in Stack.
- Le **soglie** (larghezza minima di un elemento della Grid, soglia dello Switcher, larghezza della Sidebar) hanno due scale possibili:
  - `--spacing(N)` (es. `--spacing(64)`): segue il tema, ma soglie lunghe come `--spacing(120)` sono poco leggibili.
  - `--container-*` (`3xs`…`7xl`): nomi già noti agli agenti (`max-w-md`, `@md:`), indipendenti dal tema.
- Tailwind 4 emette di default solo le variabili di tema usate (`@theme static` per emetterle tutte, [theme](https://tailwindcss.com/docs/theme)). Un `var(--container-3xs)` dentro un valore arbitrario conta come uso: verificato compilando le classi candidate con `tailwindcss` 4.3.5 (la versione del repo), che emette `--container-3xs: 16rem` nel `:root`.

Verifica (compilazione con `compile().build([...])` di `tailwindcss` 4.3.5), CSS generato:

```css
.grid-cols-\[repeat\(auto-fit\,minmax\(min\(var\(--container-3xs\)\,100\%\)\,1fr\)\)\] { grid-template-columns: repeat(auto-fit,minmax(min(var(--container-3xs), 100%),1fr)); }
.grow-999 { flex-grow: 999; }
.min-w-1\/2 { min-width: calc(1 / 2 * 100%); }
.basis-64 { flex-basis: calc(var(--spacing) * 64); }
:is(.\*\:basis-\[calc\(…\)\] > *) { flex-basis: calc((var(--threshold) - 100%) * 999); }
:is(.has-\[\>\:nth-child\(5\)\]\:\*\:basis-full:has( > :nth-child(5)) > *) { flex-basis: 100%; }
.\@container { container-type: inline-size; }
@container (width >= 28rem) { /* @md:flex-row */ }
```
- Le funzioni utility `@utility grid-min-* { … --value(--container-*) }` esistono ([adding custom styles](https://tailwindcss.com/docs/adding-custom-styles)), ma richiederebbero che il consumatore importi un CSS di trama. Con i valori arbitrari letterali non serve.

## Come le librerie espongono questi layout

| Libreria | Componenti di layout | Intrinseco o a breakpoint | Fonte |
|---|---|---|---|
| Every Layout | Stack, Box, Center, Cluster, Sidebar, Switcher, Cover, Grid, Frame, Reel, Imposter, Icon, Container (custom element) | intrinseco: soglie come props (`threshold`, `sideWidth`, `contentMin`, `limit`, `space`) | [layouts](https://every-layout.dev/layouts/) |
| Bedrock Layout | Stack, Inline, InlineCluster, Split, Columns, ColumnDrop, Grid, Center, Cover, Frame, Reel | intrinseco in CSS puro: `minItemWidth`, `switchAt`, `fraction`; props → `data-br-*` + variabili CSS in `style` | [repo](https://github.com/Bedrock-Layouts/Bedrock) |
| Braid (SEEK) | Box, Stack, Inline, Columns (`collapseBelow`, `reverse`), Tiles (`columns` 1–5), Spread, Bleed, ContentBlock, Hidden | a breakpoint nominati (`mobile`/`tablet`/`desktop`/`wide`) | [Tiles](https://seek-oss.github.io/braid-design-system/components/Tiles), [Columns](https://seek-oss.github.io/braid-design-system/components/Columns), [Box](https://seek-oss.github.io/braid-design-system/components/Box) |
| Chakra UI | Box, Flex, Stack, Wrap, Group, Center, Container, Grid, SimpleGrid, Bleed, Float, AspectRatio… | `SimpleGrid minChildWidth` è intrinseco ("css grid auto-fit and minmax() internally"); il resto a breakpoint | [SimpleGrid](https://chakra-ui.com/docs/components/simple-grid) |
| Mantine | SimpleGrid, Group, Flex, Stack, Container, Grid… | `SimpleGrid type="container"` usa container queries; le chiavi devono essere px/em, non i breakpoint del tema | [SimpleGrid](https://mantine.dev/core/simple-grid/) |
| Radix Themes | Box, Flex, Grid, Container, Section | a breakpoint, oggetto `{ initial, md }` come trama; `Grid columns` accetta anche stringhe template | [Box](https://www.radix-ui.com/themes/docs/components/box), [Grid](https://www.radix-ui.com/themes/docs/components/grid) |

Di qui due modi di esporre le soglie: **valori chiusi** (Braid `columns` 1–5, i breakpoint di Radix) o **lunghezze libere** (Bedrock `minItemWidth={300}`, Mantine `'300px'`, Every Layout `threshold="30rem"`). Le lunghezze libere vanno contro le props a valori chiusi di trama (ADR 0002) e contro le classi letterali nel `dist`: un valore libero diventa uno `style` inline o una variabile, come fa Bedrock.

## Box

Box in Braid, Radix Themes e Chakra è il componente più basso: le utility del sistema (padding, display, background, posizione) come props su un `div`, con `component`/`as` per il tag ([Braid](https://seek-oss.github.io/braid-design-system/components/Box), [Radix](https://www.radix-ui.com/themes/docs/components/box)). Serve perché in quelle librerie il consumatore non ha un sistema di utility con i token. Il Box di Every Layout (padding, bordo, colori invertiti) è a pagamento; da quel che si vede è una superficie, e in trama la superficie è Card.

Per trama:

- il consumatore ha Tailwind con gli stessi token: `<div className="p-4 bg-card">` è già un Box;
- il polimorfismo passa da `render` su ogni componente (ADR 0002);
- shadcn, l'ancora dell'API (ADR 0002), non ha Box;
- un Box con props tipo `p`, `display`, `bg` darebbe due modi di scrivere lo stesso stile, cosa che ADR 0002 evita (vedi il rifiuto di `asChild`).

Verdetto: **Box non entra.** Resta il rischio che un agente abituato a Chakra o Radix scriva `<Box>` per abitudine: basta una riga nelle docs per agenti ("niente Box: usa un `div` con `className`").

## Proposta per #82

1. **Grid** con soglia a valori chiusi (es. `minItemWidth` sulla scala `--container-*`) e `gap` come Stack.
2. **Switcher** e **Sidebar**: componenti propri o props di Stack (es. `switchAt`). La scelta è di #82.
3. Cluster, Center, Cover, Reel, Frame: ricette di utility nelle docs, nessun componente.
4. Container queries: una variante "sul contenitore" delle prop responsive esistenti è possibile con la stessa tecnica a tabelle; costo in classi pari alle prop responsive di oggi (ADR 0002). Da decidere se serve, visto che Grid/Switcher/Sidebar coprono i casi comuni senza query.

## Aperto

- Le classi sono verificate in compilazione, non a schermo: il comportamento a larghezze diverse va visto nel prototipo di #82 (in Storybook, anche dentro un consumatore con `@source "./dist"`).
- Accessibilità del Reel (regione scorrevole raggiungibile da tastiera): non verificata qui, conta solo se il Reel diventa componente.
