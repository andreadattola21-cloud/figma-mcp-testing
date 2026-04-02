# @ds/core — Design System

## Obiettivo del progetto

Questo progetto è un **Design System** costruito con **React 19 + TypeScript + Tailwind CSS v4**.  
I componenti vengono estratti direttamente da design Figma tramite il **Figma MCP server** e tradotti in codice React riutilizzabile, accessibile e mantenibile.

L'obiettivo principale è fornire una libreria di componenti **scalabile**, **coerente** e **Figma-driven**: ogni componente rispecchia fedelmente il design e i token definiti in Figma, garantendo un single source of truth tra design e codice.

---

## Requisiti

| Tool       | Versione consigliata |
| ---------- | -------------------- |
| **Node.js** | `>= 22` (LTS)      |
| **npm**     | `>= 10`            |

> Si consiglia l'uso di [nvm](https://github.com/nvm-sh/nvm) per gestire la versione di Node:
> ```bash
> nvm use 22
> ```

---

## Comandi principali

```bash
# Installare le dipendenze
npm install

# Avviare il dev server (Vite)
npm run dev

# Build di produzione
npm run build

# Type-check (senza emettere file)
npm run lint

# Eseguire i test (Vitest, singola esecuzione)
npm run test

# Eseguire i test in watch mode
npm run test:watch

# Avviare Storybook (porta 6006)
npm run storybook

# Build statica di Storybook
npm run storybook:build
```

---

## Stack tecnologico

- **React 19** + **TypeScript 6**
- **Tailwind CSS v4** — theming tramite CSS custom properties
- **class-variance-authority (CVA)** — gestione varianti dei componenti
- **Vite 8** — bundler e dev server
- **Vitest 4** + **React Testing Library** — unit testing
- **Storybook 8** — documentazione visiva e playground

---

## Struttura dei componenti

Il Design System organizza i componenti in **quattro livelli**, seguendo il principio di composizione progressiva:

```
src/
├── tokens/         Design tokens (colori, tipografia, spaziatura)
├── primitives/     Componenti base atomici
├── composites/     Componenti composti da primitives
├── layouts/        Componenti di layout
├── utils/          Utility (cn per class merging)
└── styles/         Tema globale Tailwind (CSS custom properties)
```

### Perché questa suddivisione?

La struttura a livelli garantisce **separazione delle responsabilità** e **riusabilità massima**:

- **`tokens/`** — Contiene i design token estratti da Figma (colori, tipografia, spaziatura) come valori TypeScript e CSS custom properties. Sono il contratto tra design e codice: se un colore cambia in Figma, si aggiorna il token e tutto il sistema si adegua.

- **`primitives/`** — Componenti atomici (Button, Badge, Input, SectionHeading, ecc.). Ogni primitiva è un building block autonomo, con varianti gestite tramite CVA, ref forwarding e piena accessibilità. Non dipendono da altri componenti del sistema.

- **`composites/`** — Componenti più complessi costruiti combinando le primitive (ProductCard, CategoryCard, Dialog, Form, ecc.). Questa separazione permette di comporre UI complesse senza duplicare logica o stile.

- **`layouts/`** — Componenti dedicati al posizionamento e alla griglia (Container, Grid, Stack). Separano la logica di layout da quella di presentazione, rendendo i componenti indipendenti dal contesto in cui vengono usati.

### Struttura di ogni componente

Ogni componente segue una struttura standardizzata:

```
src/primitives/button/
├── button.tsx           # Implementazione
├── button.test.tsx      # Unit test (Vitest + RTL)
├── button.stories.tsx   # Storybook stories
└── index.ts             # Re-export
```

---

## Design Tokens

I token sono definiti in `src/styles/globals.css` come CSS custom properties e mappati nel tema Tailwind v4 tramite `@theme inline`. I valori provengono direttamente da Figma.

Colori principali:
- **Primary:** `#B88E2F` — colore brand principale
- **Secondary:** `#F4F5F7` — sfondo chiaro
- **Accent:** `#2EC1AC` — accenti verdi
- **Destructive:** `#E97171` — stati di errore

Font: **Poppins** (sans-serif)

---

## Testing

Il framework di test è **Vitest** con **React Testing Library**.  
I test verificano: rendering, varianti, ref forwarding e accessibilità base.  
I componenti vengono interrogati tramite ruoli e label accessibili, mai tramite classi CSS.

```bash
npm run test          # esecuzione singola
npm run test:watch    # watch mode
```

---

## Storybook

Storybook è configurato con addon per accessibilità (`@storybook/addon-a11y`).

```bash
npm run storybook     # avvia su http://localhost:6006
```

---

## Licenza

MIT
