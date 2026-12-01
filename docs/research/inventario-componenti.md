# Inventario: cosa manca a trama rispetto a Base UI e shadcn/ui

Ricerca per l'issue #76 (mappa #75). Data: 2026-12-01.

## Fonti

- **Base UI**: `@base-ui/react@1.9.0` (versione in `node_modules`, range `^1.9.0` in `package.json`). Elenco primitive da `node_modules/@base-ui/react/index.d.ts`; parti da `<primitiva>/index.parts.d.ts`; pagine in `node_modules/@base-ui/react/docs/react/components/*.md`.
- **shadcn/ui, variante Base UI**: registry ufficiale `https://ui.shadcn.com/r/styles/base-nova/registry.json` (65 item `registry:ui`; `base-vega` è identico) e i singoli item `https://ui.shadcn.com/r/styles/base-nova/<nome>.json` (import, dipendenze, uso di `Portal`). Indice pagine: `https://ui.shadcn.com/docs/components` (sezione `/docs/components/base/*`).
- **trama**: `src/index.ts` e `src/components/*.tsx` su `origin/main` (78293ca).

## trama oggi

Button, Card, Checkbox, Dialog, Field (+Label/Description/Error), Input, Menu (Trigger, Content, Group, Item, Label, Separator), Select, Stack, Text, Toast (`ToastProvider` + `toast()`).
Primitive Base UI usate: button, checkbox, dialog, field, input, menu, select, toast, use-render.

Lacune parziali nei componenti esistenti (rispetto a shadcn base-nova):
- **Menu**: mancano CheckboxItem, RadioGroup/RadioItem, Sub/SubTrigger/SubContent (Base UI `Menu.SubmenuRoot`), Shortcut.
- **Card**: manca `CardAction`.
- **Field**: mancano FieldGroup, FieldSet/FieldLegend (Base UI `Fieldset`), FieldSeparator, FieldContent, FieldTitle.
- **Select**: mancano ScrollUp/DownButton.

## Primitive Base UI 1.9.0

Legenda stato: **in trama** / **mancante** / **utility** (non è un componente visivo).

| Primitiva | Stato | Parti | Portal |
|---|---|---|---|
| Accordion | mancante | Root, Item, Header, Trigger, Panel | no |
| AlertDialog | mancante | Root, Trigger, Portal, Backdrop, Viewport, Popup, Title, Description, Close, Handle | sì |
| Autocomplete | mancante | Root, Value, Trigger, Input, InputGroup, Icon, Clear, List, Status, Portal, Backdrop, Positioner, Popup, Arrow, Group, GroupLabel, Item, Row, Collection, Empty, Separator | sì |
| Avatar | mancante | Root, Image, Fallback | no |
| Button | in trama | (singolo) | no |
| Checkbox | in trama | Root, Indicator | no |
| CheckboxGroup | mancante | (singolo, raggruppa Checkbox) | no |
| Collapsible | mancante | Root, Trigger, Panel | no |
| Combobox | mancante | Root, Label, Value, Input, InputGroup, Trigger, List, Status, Portal, Backdrop, Positioner, Popup, Arrow, Icon, Group, GroupLabel, Item, ItemIndicator, Chips, Chip, ChipRemove, Row, Collection, Empty, Clear, Separator | sì |
| ContextMenu | mancante | Root, Trigger, Portal, Backdrop, Positioner, Popup, Arrow, Group, GroupLabel, Item, CheckboxItem(+Indicator), LinkItem, RadioGroup, RadioItem(+Indicator), SubmenuRoot, SubmenuTrigger, Separator | sì |
| CSPProvider | utility | provider | no |
| Dialog | in trama | Root, Trigger, Portal, Backdrop, Viewport, Popup, Title, Description, Close | sì |
| DirectionProvider | utility (mancante) | provider + `useDirection` | no |
| Drawer | mancante | Root, Trigger, Portal, Backdrop, Viewport, Popup, Content, Title, Description, Close, SwipeArea, Indent, IndentBackground, Provider, VirtualKeyboardProvider, Handle | sì |
| Field | in trama | Root, Label, Control, Description, Error, Validity, Item | no |
| Fieldset | mancante | Root, Legend | no |
| Form | mancante | (singolo) | no |
| Input | in trama | (singolo) | no |
| Menu | in trama (parziale) | Root, Trigger, Portal, Backdrop, Positioner, Popup, Arrow, Group, GroupLabel, Item, CheckboxItem, RadioGroup, RadioItem, LinkItem, SubmenuRoot, SubmenuTrigger, Separator | sì |
| Menubar | mancante | (singolo, contiene Menu.Root) | sì (via Menu) |
| mergeProps | utility | funzione | no |
| Meter | mancante | Root, Track, Indicator, Value, Label | no |
| NavigationMenu | mancante | Root, List, Item, Trigger, Icon, Content, Link, Portal, Positioner, Viewport, Backdrop, Popup, Arrow | sì |
| NumberField | mancante | Root, Group, Increment, Decrement, Input, ScrubArea, ScrubAreaCursor | no |
| OTPField | mancante | Root, Input, Separator | no |
| Popover | mancante | Root, Trigger, Portal, Positioner, Popup, Arrow, Backdrop, Title, Description, Close, Viewport, Handle | sì |
| PreviewCard | mancante | Root, Trigger, Portal, Positioner, Popup, Arrow, Backdrop, Viewport, Handle | sì |
| Progress | mancante | Root, Track, Indicator, Value, Label | no |
| Radio | mancante | Root, Indicator | no |
| RadioGroup | mancante | (singolo, contiene Radio) | no |
| ScrollArea | mancante | Root, Viewport, Content, Scrollbar, Thumb, Corner | no |
| Select | in trama | Root, Trigger, Value, Icon, Portal, Positioner, Popup, List, Item, ItemText, ItemIndicator, Group, GroupLabel, Separator, ScrollUp/DownArrow | sì |
| Separator | mancante | (singolo) | no |
| Slider | mancante | Root, Label, Value, Control, Track, Indicator, Thumb | no |
| Switch | mancante | Root, Thumb | no |
| Tabs | mancante | Root, List, Tab, Indicator, Panel | no |
| Toast | in trama | Provider, Portal, Viewport, Root, Title, Description, Action, Close (+ manager) | sì |
| Toggle | mancante | (singolo) | no |
| ToggleGroup | mancante | (singolo, contiene Toggle) | no |
| Toolbar | mancante | Root, Group, Button, Link, Input, Separator | no |
| Tooltip | mancante | Provider, Root, Trigger, Portal, Positioner, Popup, Arrow, Viewport, Handle | sì |
| useRender | utility (usata) | hook | no |

Nota: `node_modules/@base-ui/react/filter-dropdown/` esiste ma non è esportato da `index.d.ts` né documentato: interno, escluso.

## Catalogo shadcn/ui (base-nova)

Stato: **in trama**, **mancante**, **blocco/esempio** (composizione o pagina docs senza componente proprio), **escluso** (fuori ambito o vuoto). "Dip. esterne" esclude `cn`, `class-variance-authority` e icone.

### Componenti generici

| shadcn | Stato | Primitiva Base UI | Portal | Dip. esterne / note |
|---|---|---|---|---|
| accordion | mancante | accordion | no | |
| alert | mancante | nessuna | no | Alert, Title, Description, Action |
| alert-dialog | mancante | alert-dialog | sì | + Media; usa button |
| aspect-ratio | mancante | nessuna | no | solo CSS |
| avatar | mancante | avatar | no | + AvatarGroup, GroupCount, Badge |
| badge | mancante | use-render | no | |
| breadcrumb | mancante | use-render | no | List, Item, Link, Page, Separator, Ellipsis |
| button | in trama | button | no | |
| button-group | mancante | use-render | no | + Separator, Text; usa separator |
| calendar | mancante | nessuna | no | **react-day-picker, date-fns** |
| card | in trama (parziale) | nessuna | no | manca CardAction |
| carousel | mancante | nessuna | no | **embla-carousel-react** |
| chart | mancante | nessuna | no | **recharts** (3.8.0 nel registry) |
| checkbox | in trama | checkbox | no | |
| collapsible | mancante | collapsible | no | |
| combobox | mancante | combobox | sì | Chips, Chip, Empty, Collection; usa input-group |
| command | mancante | nessuna | sì (CommandDialog via dialog) | **cmdk**; in Base UI l'alternativa nativa è Autocomplete |
| context-menu | mancante | context-menu | sì | Sub, CheckboxItem, RadioItem, Shortcut |
| dialog | in trama | dialog | sì | trama non esporta Overlay/Portal |
| direction | mancante (utility) | direction-provider | no | DirectionProvider, useDirection |
| drawer | mancante | drawer | sì | + SwipeHandle, Header, Footer |
| dropdown-menu | in trama come Menu (parziale) | menu | sì | vedi lacune Menu |
| empty | mancante | nessuna | no | Header, Title, Description, Content, Media |
| field | in trama (parziale) | nessuna in shadcn (label, separator) | no | trama poggia su Base UI field; mancano Group, Set, Legend, Separator, Content, Title |
| hover-card | mancante | preview-card | sì | |
| input | in trama | input | no | |
| input-group | mancante | nessuna | no | Addon, Button, Text, Input, Textarea; serve a combobox e command |
| input-otp | mancante | nessuna in shadcn | no | **input-otp**; Base UI 1.9 ha OTPField nativo, quindi dipendenza evitabile |
| item | mancante | use-render | no | Media, Content, Actions, Group, Separator, Title, Description, Header, Footer |
| kbd | mancante | nessuna | no | Kbd, KbdGroup |
| label | in trama (FieldLabel) | nessuna | no | shadcn ha un Label autonomo, trama solo dentro Field |
| menubar | mancante | menubar + menu | sì | |
| native-select | mancante | nessuna | no | `<select>` nativo stilizzato |
| navigation-menu | mancante | navigation-menu | sì | + Indicator, Positioner |
| pagination | mancante | nessuna | no | usa button |
| popover | mancante | popover | sì | + Header, Title, Description |
| progress | mancante | progress | no | Track, Indicator, Label, Value |
| radio-group | mancante | radio + radio-group | no | |
| resizable | mancante | nessuna | no | **react-resizable-panels** |
| scroll-area | mancante | scroll-area | no | |
| select | in trama | select | sì | mancano ScrollUp/DownButton |
| separator | mancante | separator | no | |
| sheet | mancante | dialog | sì | Dialog laterale (side) |
| sidebar | mancante | use-render | no (via sheet su mobile) | usa sheet, skeleton, tooltip, hook use-mobile; molto grande |
| skeleton | mancante | nessuna | no | |
| slider | mancante | slider | no | |
| sonner | escluso | nessuna | no | **sonner, next-themes**; non in indice docs base, sostituito da toast |
| spinner | mancante | nessuna | no | |
| switch | mancante | switch | no | |
| table | mancante | nessuna | no | solo markup `<table>` |
| tabs | mancante | tabs | no | |
| textarea | mancante | nessuna | no | |
| toast | in trama | toast | sì | |
| toggle | mancante | toggle | no | |
| toggle-group | mancante | toggle + toggle-group | no | |
| tooltip | mancante | tooltip | sì | |
| form | escluso | nessuna | no | item vuoto nel registry; la form si fa con Field |

### Componenti per interfacce chat/AI (nuovi nel registry)

attachment, bubble, marker, message, message-scroller, questionnaire, trace, code-block: tutti **mancanti**, nessuna primitiva Base UI dedicata (solo use-render). message-scroller e questionnaire dipendono da **@shadcn/react**; code-block dal hook use-highlighted-code; trace da collapsible. Probabilmente fuori ambito per trama: da decidere in mappa.

### Blocchi ed esempi (non componenti)

- **data-table**: pagina docs, composizione di table + **@tanstack/react-table**.
- **date-picker**: pagina docs, calendar + popover (**react-day-picker, date-fns**).
- **typography**: pagina docs di stili per tag HTML, nessun componente (in trama c'è `Text`).
- **Blocchi** `registry:block`: login-01..05, signup-01..05, dashboard-01, sidebar-01..16, preview*. Composizioni, non componenti.

## Riepilogo

- Primitive Base UI 1.9.0 non ancora usate da trama: 30 componenti (escluse le utility), di cui 10 con portal (AlertDialog, Autocomplete, Combobox, ContextMenu, Drawer, Menubar, NavigationMenu, Popover, PreviewCard, Tooltip).
- shadcn base-nova: 10 componenti generici già in trama (alcuni parziali), 45 mancanti, 8 per chat/AI, 3 pagine esempio.
- Dipendenze esterne richieste solo da: calendar/date-picker (react-day-picker, date-fns), chart (recharts), carousel (embla-carousel-react), resizable (react-resizable-panels), command (cmdk), input-otp (input-otp, evitabile con OTPField), data-table (@tanstack/react-table), sonner (escluso).
- Tutti gli altri mancanti si fanno con Base UI o con markup puro, senza nuove dipendenze.
