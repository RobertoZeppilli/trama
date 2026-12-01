# Dipendenze esterne su subpath con peer opzionali, API shadcn su Base UI dove basta

La 1.0 copre tutto il catalogo di shadcn/ui, compresi i componenti che in shadcn portano una libreria esterna. Per non far pagare quelle librerie a chi non le usa, `trama` resta senza dipendenze oltre Base UI: i componenti che ne hanno bisogno (Calendar, Chart, Carousel, Resizable, MessageScroller, Questionnaire, CodeBlock) si importano da un subpath dedicato (`trama/chart`) e dichiarano la libreria come peer dependency opzionale. Dove Base UI copre già il comportamento, si tiene l'API di shadcn (nomi e parti) ma la si costruisce su Base UI: Command su Autocomplete invece di cmdk, InputOTP su OTPField invece di input-otp.

## Considered Options

- **Peer opzionali nel solo entry `trama`**: il barrel contiene `import "recharts"`, e il build di chi importa solo `Button` si rompe se recharts non è installato.
- **Dipendenze normali**: le installano sempre tutti.
- **Un subpath per ogni componente**: più uniforme, ma raddoppia i percorsi di import da tenere stabili.
- **cmdk e input-otp come in shadcn**: API identica al millimetro, ma con due dipendenze per comportamenti che Base UI già ha.

## Consequences

- I subpath fanno parte dei percorsi di import: rinominarli o spostare un componente fra `trama` e un subpath è una modifica incompatibile.
- Le prop di cmdk e input-otp senza equivalente in Base UI si annotano come scostamento nelle docs di Command e InputOTP (regola di ADR 0002).
- Un componente nuovo che porta una dipendenza va su un subpath; uno che non ne porta va in `trama`.
