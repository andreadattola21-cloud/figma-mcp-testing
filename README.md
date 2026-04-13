# @ds/core — Design System

## Cos'è questo progetto

Un **template operativo** per creare design system Figma-driven con **React 19 + TypeScript + Tailwind CSS v4**.

Non è un generico starter: è una struttura progettata per sfruttare **Figma MCP Server** e **Code Connect** come ponte tra design e codice, con istruzioni dettagliate che guidano un agente AI (GitHub Copilot) nell'intero ciclo di vita — dall'estrazione dei token alla pagina finale pixel-perfect.

---

## Su cosa si basa

| Fondamenta | Perché |
|---|---|
| **[Figma Simple Design System (SDS)](https://github.com/figma/sds)** | Reference ufficiale Figma per Code Connect, struttura cartelle, pattern di connessione componenti |
| **[Figma MCP Server](https://developers.figma.com/docs/figma-mcp-server/)** | Estrazione design data (token, layout, screenshot, metadata) via tool AI |
| **[Code Connect React API](https://developers.figma.com/docs/code-connect/react)** | Mapping bidirezionale Figma ↔ Code con `figma.connect()` |
| **CVA (class-variance-authority)** | Gestione type-safe delle varianti componenti |
| **Tailwind CSS v4 `@theme inline`** | Token come CSS custom properties, zero config runtime |

---

## Cosa puoi fare con questa struttura

### 1. Estrarre design tokens da Figma
Usa lo skill `extract-tokens` con il Figma MCP server per sincronizzare colori, tipografia e spaziatura dal file Figma direttamente in `src/styles/globals.css` e `src/tokens/`.

### 2. Creare componenti da un link Figma
Incolla un URL Figma e lo skill `figma-to-component` guida l'estrazione in due fasi:
- **Phase 1:** estrae dati da 5 tool MCP, salva in `temp-outputs/` per review
- **Phase 2:** implementa il componente (CVA + forwardRef + test + Code Connect)

### 3. Costruire pagine pixel-perfect responsive
Le istruzioni coprono: breakpoint strategy mobile-first, layout primitives (Container, Grid), responsive typography, collapse patterns, carousel/slider dinamici, coordinate conversion da Figma, e validazione su 6 viewport.

### 4. Pubblicare Code Connect su Figma
Ogni componente DS ha un file `.figma.tsx` che mappa props e varianti Figma → codice React. Dopo il publish (`npm run cc:publish`), i designer vedono snippet di codice reali in Figma Dev Mode.

### 5. Verificare l'allineamento Figma ↔ Implementation
Lo skill `figma-alignment-check` è una checklist operativa: struttura, colori, tipografia, responsive, interazioni — con cross-validation contro i dati MCP estratti.

### 6. Testare ogni componente
Vitest + React Testing Library + vitest-axe. Ogni componente viene testato per rendering, varianti, ref forwarding e accessibilità.

---

## Requisiti

| Tool | Versione |
|---|---|
| **Node.js** | `>= 22` (LTS) |
| **npm** | `>= 10` |

```bash
nvm use 22
```

---

## Setup

```bash
# Installare le dipendenze
npm install

# Copiare le variabili d'ambiente
cp .env.example .env
# Compilare FIGMA_ACCESS_TOKEN e FIGMA_FILE_KEY
```

### Figma Auth

1. Crea un [Personal Access Token](https://www.figma.com/developers/api#authentication) con scope:
   - **Code Connect** (Write)
   - **File content** (Read)
2. Copia `.env.example` → `.env` e imposta `FIGMA_ACCESS_TOKEN` e `FIGMA_FILE_KEY`

---

## Comandi

```bash
npm run dev              # Dev server (Vite)
npm run build            # Build di produzione (lib UMD + ESM)
npm run lint             # Type-check (tsc --noEmit)
npm run test             # Test (Vitest, singola esecuzione)
npm run test:watch       # Test in watch mode
npm run storybook        # Storybook (http://localhost:6006)
npm run storybook:build  # Build statica Storybook
npm run cc:publish       # Pubblica Code Connect su Figma
npm run cc:validate      # Valida Code Connect (dry run)
```

---

## Stack tecnologico

- **React 19** + **TypeScript** — componenti type-safe con forwardRef
- **Tailwind CSS v4** — theming via `@theme inline` + CSS custom properties
- **class-variance-authority (CVA)** — varianti dichiarative
- **Vite** — bundler e dev server, output lib (UMD + ESM)
- **Vitest** + **React Testing Library** + **vitest-axe** — unit test + a11y
- **Storybook 8** — documentazione visiva
- **@figma/code-connect** — bridge design ↔ code

---

## Struttura del progetto

```
src/
├── tokens/          Design tokens (colori, tipografia, spaziatura)
├── primitives/      Componenti atomici (Button, Input, Badge, ecc.)
├── composites/      Componenti composti da primitive (Card, Form, ecc.)
├── layouts/         Layout primitives (Container, Grid)
├── pages/           Composizioni pagina full-page
├── figma/           Code Connect files (.figma.tsx)
│   ├── primitives/  Mapping Figma → primitivi
│   ├── compositions/ Mapping Figma → compositi
│   └── icons/       Mapping Figma → icone
├── utils/           Utility (cn per class merging)
├── styles/          Tema globale (globals.css con @theme inline)
└── test/            Setup test (vitest-axe matchers)

.github/
├── copilot-instructions.md    Istruzioni principali per l'agente AI
├── instructions/              Regole specifiche per file pattern
│   └── styling-rules.instructions.md
└── skills/                    Workflow operativi
    ├── extract-tokens/        Estrazione token da Figma
    ├── figma-to-component/    Creazione componenti da Figma
    └── figma-alignment-check/ Verifica allineamento design ↔ code

figma.config.json              Config Code Connect CLI + documentUrlSubstitutions
```

### Principi di architettura

- **Tokens** — Single source of truth tra Figma e codice. Aggiorna il token, tutto il sistema si adegua.
- **Primitives** — Building block autonomi, zero dipendenze interne, varianti CVA, accessibili.
- **Composites** — Combinano primitive senza duplicare logica o stile.
- **Layouts** — Separano posizionamento da presentazione. Container gestisce max-width + padding responsive; Grid gestisce colonne per breakpoint.
- **Code Connect** — I file `.figma.tsx` in `src/figma/` mappano i componenti Figma al codice reale. Separati dai sorgenti per chiarezza.

### Struttura di ogni componente

```
src/primitives/button/
├── button.tsx            # Implementazione (CVA + forwardRef)
├── button.test.tsx       # Unit test (render, varianti, ref, a11y)
├── button.stories.tsx    # Storybook (solo se ha varianti)
└── index.ts              # Re-export

src/figma/primitives/
└── Button.figma.tsx      # Code Connect (figma.connect() → React)
```

---

## Istruzioni AI e Skills

Le istruzioni in `.github/` sono il cuore del progetto. Guidano GitHub Copilot (o qualsiasi agente AI) con regole precise su:

- **Pattern componente** — CVA + forwardRef + cn() + VariantProps (obbligatorio)
- **Styling** — Semantic tokens, gap over space, responsive mobile-first, no raw colors
- **Workflow Figma** — Two-phase (extract → review → implement), 5 tool MCP, cross-validation
- **Code Connect** — React parser API completa (string, enum, boolean, nestedProps, children, instance, slot, className, variant restrictions, icon patterns)
- **Testing** — Per ruoli/label accessibili, mai per className
- **Fix discipline** — Root cause analysis, targeted fixes, lessons-learned tracking

Queste istruzioni si basano sulla [documentazione ufficiale Figma Code Connect](https://developers.figma.com/docs/code-connect/react) e sul [Simple Design System (SDS)](https://github.com/figma/sds) di Figma, integrate con best practice operative testate sul campo.

---

## Licenza

MIT
