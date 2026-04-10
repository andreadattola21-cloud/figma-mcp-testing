# Design System Strategy — Figma + MCP + Lit

> Analisi operativa per un DS scalabile, multi-team, multi-prodotto, multi-tema.
> Basata su: Figma guidelines ufficiali, figma/sds, Code Connect HTML/Lit, e lo stato attuale del progetto.

---

## Indice

1. [Research & Pattern](#1-research--pattern)
2. [Checklist di conformità](#2-checklist-di-conformità)
3. [Strategia di integrazione con figma/sds](#3-strategia-di-integrazione-con-figmasds)
4. [Struttura consigliata — Figma Library](#4-struttura-consigliata--figma-library)
5. [Struttura consigliata — Repository Lit](#5-struttura-consigliata--repository-lit)
6. [Prompt/Skill operativi per Figma MCP](#6-promptskill-operativi-per-figma-mcp)
7. [Roadmap di implementazione](#7-roadmap-di-implementazione)

---

## 1. Research & Pattern

### 1.1 Architettura token a 3 livelli (Figma → CSS → TS)

Il pattern più consolidato per DS enterprise è il **token aliasing a 3 livelli**:

```
┌─────────────────────────────────────────────────────────┐
│  FIGMA (Variables)                                       │
│  Collection: "Primitives"    → color-blue-500: #3B82F6   │
│  Collection: "Semantic"      → color-action: {blue-500}  │
│  Collection: "Component"     → button-bg: {color-action}  │
│  Modes: light / dark / brand-A / brand-B                  │
└──────────────────────┬──────────────────────────────────┘
                       │ MCP get_variable_defs
                       ▼
┌─────────────────────────────────────────────────────────┐
│  CSS Custom Properties (globals.css)                      │
│  :root { --ds-color-blue-500: #3B82F6; }   ← primitive   │
│  :root { --ds-color-action: var(--ds-color-blue-500); }   │
│  .dark { --ds-color-action: var(--ds-color-blue-300); }   │
└──────────────────────┬──────────────────────────────────┘
                       │ import
                       ▼
┌─────────────────────────────────────────────────────────┐
│  TypeScript Token Objects (src/tokens/*.ts)                │
│  colors.ts, typography.ts, spacing.ts                     │
│  → usati per documentazione, Storybook, JS logic          │
│  → CSS vars è la source-of-truth per il rendering         │
└─────────────────────────────────────────────────────────┘
```

**Pattern SDS**: figma/sds usa `scripts/tokens/app.mjs` per generare `theme.css` con prefisso `--sds-*`. Tutte le variabili Figma diventano CSS custom properties con naming 1:1.

**Pattern nostro (Lit)**: Stessa architettura, ma:
- Prefisso `--ds-*` (non `--sds-*`) per evitare collisioni se si importa SDS
- CSS vars definite in `globals.css` (Light DOM = accesso diretto)
- TS tokens in `src/tokens/` come specchio per type-safety e documentazione

### 1.2 Component Taxonomy (Atomic Design adattato)

| Livello | SDS | Nostro DS | Descrizione |
|---|---|---|---|
| **Tokens** | Variables + Styles | `src/tokens/` + `globals.css` | Valori primitivi (colori, typo, spacing, radii, shadows) |
| **Primitives** | `src/ui/primitives/` | `src/primitives/` | Componenti che non possono essere ridotti ulteriormente: Button, Input, Badge, Avatar, Icon, Text, Link, Tag |
| **Composites** | `src/ui/compositions/` | `src/composites/` | Composizioni di primitives: Card, Form, Dialog, Notification, Menu |
| **Layouts** | `src/ui/layout/` | `src/layouts/` | Componenti strutturali senza corrispondenza Figma: Container, Grid, Stack |
| **Sections** | (nei compositions) | `src/sections/` ← **nuovo** | Sezioni di pagina riutilizzabili: Header, Footer, Hero, CardGrid, FeaturesBar |
| **Pages** | App.tsx | `src/pages/` | Composizioni full-page per test/demo |

**Insight critico da SDS**: Layout components (Container, Grid) **non hanno** corrispondenza in Figma. Sono pattern code-only necessari per rendere responsive un design statico.

### 1.3 Component API Pattern (Lit-specific)

```
Figma Component Property → Lit @property() → CSS class via classMap → CSS custom property
```

| Figma | Lit | CSS |
|---|---|---|
| Variant "Type": Primary/Secondary | `@property() variant: "primary" \| "secondary"` | `.ds-button--primary`, `.ds-button--secondary` |
| Boolean "Disabled": true/false | `@property({type: Boolean}) disabled` | `.ds-button--disabled` o `:disabled` |
| String "Label" | `@property() label` o `<slot>` | N/A (contenuto) |
| Instance swap "Icon" | `<slot name="icon">` | N/A (composizione) |
| Number "Size": sm/md/lg | `@property() size: "sm" \| "md" \| "lg"` | `.ds-button--sm`, `.ds-button--md` |

### 1.4 Theming Strategy (Multi-tema)

Per supportare multi-tema scope multi-team:

```css
/* Tier 1: Primitivi — valori grezzi, mai usati direttamente nei componenti */
:root {
  --ds-color-blue-500: #3B82F6;
  --ds-color-blue-300: #93C5FD;
  --ds-color-purple-700: #2F1893;
}

/* Tier 2: Semantici — usati nei componenti */
:root {
  --ds-color-action: var(--ds-color-blue-500);
  --ds-color-action-hover: var(--ds-color-blue-300);
  --ds-color-surface: #ffffff;
  --ds-color-on-surface: #18181b;
}

/* Tier 3: Tema override — dark mode */
.dark {
  --ds-color-action: var(--ds-color-blue-300);
  --ds-color-surface: #09090b;
  --ds-color-on-surface: #fafafa;
}

/* Tier 4: Brand override — composabile con dark */
[data-theme="brand-a"] {
  --ds-color-action: var(--ds-color-purple-700);
}
[data-theme="brand-a"].dark {
  --ds-color-action: #9F7AEA;
}
```

**Mapping Figma**: Ogni tier corrisponde a una **Variable Collection** in Figma con **modes** per tema/brand.

### 1.5 Accessibilità (WCAG 2.1 AA)

Pattern obbligatori per ogni componente:

| Aspetto | Regola | Implementazione Lit |
|---|---|---|
| Semantica HTML | Usare elementi nativi: `<button>`, `<input>`, `<nav>` | Template Lit con tag semantici |
| Focus management | Ogni elemento interattivo deve avere focus visibile | `:focus-visible` styles in globals.css |
| Keyboard nav | Tab order logico, Enter/Space per azioni | Light DOM = tab order naturale |
| ARIA | Solo quando HTML nativo non basta | `aria-label`, `aria-expanded`, `role` come property |
| Color contrast | 4.5:1 testo, 3:1 UI elements | Verificare con ogni tema |
| Screen readers | Light DOM = traversal naturale | No Shadow DOM complications |

### 1.6 Versioning & Release (multi-prodotto)

Pattern consigliato:

```
@ds/tokens    → 1.x.x  (design tokens come package indipendente)
@ds/core      → 1.x.x  (web components, dipende da tokens)
@ds/icons     → 1.x.x  (icon set, generato da Figma)
```

**Semver rules**:
- Patch: fix CSS, a11y fix senza API change
- Minor: nuovo componente, nuovo token, nuova variante
- Major: breaking change API (rename property, remove component)

**Figma sync**: ogni release major/minor → publish della Figma library corrispondente.

---

## 2. Checklist di conformità

### 2.1 Figma File Health

| # | Check | Stato | Rischio |
|---|---|---|---|
| F1 | **Variable collections**: almeno 2 (Primitives + Semantic) | ❓ Da verificare | Alto — senza aliasing i temi non funzionano |
| F2 | **Modes**: light + dark definiti come modes, non come file separati | ❓ | Alto — senza modes non si può switchare tema |
| F3 | **Naming consistente**: `category/subcategory/name` (es. `color/action/primary`) | ❓ | Medio — naming inconsistente = mapping manuale costante |
| F4 | **Component sets**: ogni componente usa Component Set con variant properties (non copie separate) | ❓ | Alto — senza variant properties Code Connect non funziona |
| F5 | **Auto Layout**: tutti i componenti usano Auto Layout (no posizionamento assoluto manuale) | ❓ | Alto — senza AL il responsive non si traduce |
| F6 | **Styles vs Variables**: colori/typo come Variables (non solo Styles) | ❓ | Medio — Variables sono necessarie per tokens pipeline |
| F7 | **Description**: ogni componente ha description = documentazione in component panel | ❓ | Basso — UX designer |
| F8 | **Pages organizzate**: pagine separate per tokens, primitives, composites, sections, pages | ✅ (file separati) | OK |
| F9 | **Prefisso nascosto**: atomi interni prefissati con `_` o `.` per escluderli dal publish | ❓ | Basso — pulizia |
| F10 | **codeSyntax**: variabili con `codeSyntax` CSS che punta ai nomi `--ds-*` | ❓ | Medio — migliora Dev Mode |

### 2.2 Codebase Lit Health

| # | Check | Stato | Rischio |
|---|---|---|---|
| C1 | **Token sync**: CSS vars in `globals.css` allineati ai Figma Variables | ⚠️ Placeholder | Alto — valori non da Figma |
| C2 | **TS token sync**: `src/tokens/*.ts` allineati a globals.css | ⚠️ Placeholder | Medio |
| C3 | **Light DOM**: tutti i componenti usano `createRenderRoot() { return this; }` | ✅ | OK |
| C4 | **BEM naming**: tutti i CSS usano `.ds-component--variant` | ✅ Pattern definito | OK |
| C5 | **classMap directive**: nessun string interpolation in `class=` | ✅ Pattern definito | OK |
| C6 | **No raw colors**: nessun hex/rgb nei componenti | ✅ Regola | Da verificare su componenti futuri |
| C7 | **Barrel exports**: ogni cartella ha `index.ts`, `src/index.ts` è il public API | ✅ | OK |
| C8 | **Test per componente**: render + variant + a11y per ogni componente | ❌ Nessun componente | Non applicabile ancora |
| C9 | **Storybook**: stories per componenti con varianti | ❌ Non configurato | Da fare |
| C10 | **Code Connect**: figma.config.json + `.figma.ts` files | ❌ Assente | Da implementare |
| C11 | **Mobile-first CSS**: media queries `min-width`, non `max-width` | ✅ Pattern definito | OK |
| C12 | **Dark mode**: `.dark` class toggle su `:root` | ✅ Struttura presente | Placeholder values |

### 2.3 Punti critici tipici

| Problema | Impatto | Mitigazione |
|---|---|---|
| **Naming incoerente Figma ↔ Code** | Mapping manuale costante, errori di sync | Definire naming convention unica, usare `codeSyntax` |
| **Varianti non normalizzate** | Code Connect non mappa correttamente | Ogni variante = un enum property nel Component Set |
| **Tokens duplicati** | Temi inconsistenti, drift | Single source: Figma Variables → MCP → CSS |
| **Componenti non atomici** | Non riusabili, difficili da mantenere | Scomporre in primitives prima di comporre |
| **Assenza di states** (hover, focus, disabled) | Implementazione incompleta | Figma: variant per stato. CSS: pseudo-classes |
| **Spacing hardcoded** | Inconsistenza cross-component | Solo spacing tokens, mai valori magici |
| **No Auto Layout** | Responsive non traducibile | Forzare AL su ogni componente Figma |

---

## 3. Strategia di integrazione con figma/sds

### 3.1 Cosa riusare da SDS

| Aspetto SDS | Riusare? | Come |
|---|---|---|
| **Component taxonomy** (Primitives/Compositions/Layout) | ✅ Sì | Adottare la stessa gerarchia. Aggiungere `sections/` per le sezioni di pagina |
| **Variable collection structure** | ✅ Sì | Duplicare il file SDS e usare come template per la struttura variabili |
| **Token naming convention** (`--sds-color-*`, `--sds-size-*`) | ⚠️ Adattare | Usare prefisso `--ds-*` per evitare collisioni. Stessa struttura gerarchica |
| **Code Connect pattern** (`documentUrlSubstitutions`) | ✅ Sì | Adottare `figma.config.json` con sostituzioni per file-agnostic linking |
| **Token extraction script** (`scripts/tokens/`) | ⚠️ Adattare | SDS usa REST API + script Node. Noi usiamo MCP. Stessa logica, diverso canale |
| **Icon generation script** (`scripts/icons/`) | ✅ Sì | Adattare per Lit (template literals vs JSX) |
| **Storybook structure** (`src/stories/`) | ✅ Sì | Stessa categorizzazione: primitives, compositions, sections |
| **React components** | ❌ No | Stack diverso (Lit). La logica di mapping props è comunque identica |
| **`codeSyntax` generation** | ✅ Sì | Generare script JS per aggiornare le variabili Figma con i nomi CSS corretti |

### 3.2 Component taxonomy allineata a SDS

```
SDS (React)                    → Nostro DS (Lit)
─────────────────────────────────────────────────
src/ui/primitives/Button/      → src/primitives/button/button.ts
src/ui/primitives/Input/       → src/primitives/input/input.ts
src/ui/primitives/Avatar/      → src/primitives/avatar/avatar.ts
src/ui/primitives/Text/        → src/primitives/text/text.ts
src/ui/primitives/Icon/        → src/primitives/icon/icon.ts
src/ui/compositions/           → src/composites/ + src/sections/
src/ui/layout/                 → src/layouts/
src/ui/icons/                  → src/icons/ (generato da script)
src/ui/hooks/                  → N/A (Lit usa reactive properties)
src/ui/providers/              → N/A (Lit usa CSS vars per theming)
src/figma/                     → src/figma/ (Code Connect files)
src/stories/                   → Storybook colocato (*.stories.ts)
```

### 3.3 Token strategy allineata a SDS

SDS usa 3 tipi di token collection in Figma:

| SDS Collection | Nostro equivalente | Contenuto |
|---|---|---|
| `color_primitives` | `Primitives / Colors` | Palette grezza: blue-100..900, black-100..1000, white |
| `color_semantic` | `Semantic / Colors` | Mappings: action, surface, on-surface, border, con modes light/dark |
| `size` | `Primitives / Spacing` | Scale 4px-based: 025 (1px), 050 (2px), 100 (4px)... |
| `typography` | `Primitives / Typography` | font-family, scale (sizes), weight |
| (composito in theme.css) | `Semantic / Typography` | font shorthand: heading, body, code |

**Naming convention allineata (nostro → SDS mapping)**:

```
--ds-color-blue-500          ↔ --sds-color-blue-500
--ds-color-action            ↔ --sds-color-action-primary
--ds-color-surface           ↔ --sds-color-white-1000 (mode-based)
--ds-space-4                 ↔ --sds-size-space-400
--ds-font-heading            ↔ --sds-font-heading
--ds-radius-md               ↔ --sds-size-radius-200
--ds-shadow-md               ↔ --sds-effects-shadows-drop-shadow-300
```

### 3.4 Code Connect per Lit

SDS usa Code Connect con parser React. Noi useremo il **parser HTML** con template files (il nuovo formato raccomandato).

**Setup**:

```json
// figma.config.json
{
  "codeConnect": {
    "include": ["src/**/*.figma.ts"],
    "label": "Lit",
    "language": "html",
    "documentUrlSubstitutions": {
      "<FIGMA_BUTTONS_BUTTON>": "https://figma.com/design/FILEKEY?node-id=XXX",
      "<FIGMA_INPUTS_INPUT>": "https://figma.com/design/FILEKEY?node-id=YYY"
    }
  }
}
```

**Esempio Code Connect per un componente Lit**:

```ts
// src/primitives/button/button.figma.ts
import figma, { html } from '@figma/code-connect/html';

figma.connect('<FIGMA_BUTTONS_BUTTON>', {
  props: {
    label: figma.string('Label'),
    disabled: figma.boolean('Disabled'),
    variant: figma.enum('Variant', {
      'Primary': 'primary',
      'Secondary': 'secondary',
      'Ghost': 'ghost',
    }),
    size: figma.enum('Size', {
      'Small': 'sm',
      'Medium': 'md',
      'Large': 'lg',
    }),
    icon: figma.instance('Icon'),
  },
  example: ({ label, disabled, variant, size, icon }) => html`
    <ds-button
      variant=${variant}
      size=${size}
      disabled=${disabled}
    >
      ${icon}
      ${label}
    </ds-button>
  `,
  imports: ["import '@ds/core/primitives/button'"],
});
```

### 3.5 Documentation & Contribution flow

```
Designer                         Developer                        CI/CD
─────────                         ─────────                        ──────
1. Crea/modifica componente       
   in Figma (variant, tokens)     
                                  2. MCP: get_variable_defs         
2. Pubblica Figma library         3. Aggiorna globals.css + tokens/  
                                  4. Crea/aggiorna Lit component     
                                  5. Crea Code Connect file          
                                  6. Crea test + story               
                                  7. PR                              
                                                                    8. npx figma connect publish
                                                                    9. npm publish @ds/core
                                                                    10. Deploy Storybook
```

---

## 4. Struttura consigliata — Figma Library

### 4.1 File separati (multi-team ready)

```
📁 DS - Tokens & Primitives (Library file #1 — Published)
├── 📄 Cover
├── 📄 Getting Started (documentazione, changelog, contribution)
├── 📄 Tokens
│   ├── 🔲 Colors (swatches con variable references)
│   ├── 🔲 Typography (type ramp samples)
│   ├── 🔲 Spacing (visual scale)
│   ├── 🔲 Radius (visual samples)
│   └── 🔲 Shadows (visual samples)
├── 📄 Primitives / Buttons
│   └── Component Set: Button [Variant, Size, State, Disabled]
├── 📄 Primitives / Inputs
│   └── Component Sets: Input, Select, Textarea, Checkbox, Radio, Switch, Slider
├── 📄 Primitives / Text
│   └── Component Sets: Heading, Body, Label, Link, Code
├── 📄 Primitives / Navigation
│   └── Component Sets: NavButton, NavPill, Breadcrumb, Pagination, Tab
├── 📄 Primitives / Feedback
│   └── Component Sets: Badge, Tag, Notification, Tooltip
├── 📄 Primitives / Media
│   └── Component Sets: Avatar, AvatarGroup, Image, Icon
├── 📄 Primitives / Overlays
│   └── Component Sets: Dialog, Menu
└── 📄 Primitives / Data
    └── Component Sets: Table, Accordion, Card (base)

📁 DS - Sections & Composites (Library file #2 — Published)
├── 📄 Cover
├── 📄 Composites / Cards
│   └── Component Sets: ProductCard, PricingCard, ReviewCard, StatCard, TestimonialCard
├── 📄 Composites / Forms
│   └── Component Sets: LoginForm, RegisterForm, ContactForm, NewsletterForm
├── 📄 Sections / Header
│   └── Component Sets: Header [Auth variant], HeaderMobile
├── 📄 Sections / Footer
│   └── Component Set: Footer
├── 📄 Sections / Hero
│   └── Component Sets: HeroBasic, HeroImage, HeroForm, HeroActions
├── 📄 Sections / Content
│   └── Component Sets: CardGrid, PanelImage, PageAccordion, PageNewsletter
└── 📄 Sections / Product
    └── Component Sets: ProductResults, ProductPage

📁 Product - Pages (Working file — per team, NOT published)
├── 📄 Home Page — Desktop (1440px)
├── 📄 Home Page — Tablet (768px)
├── 📄 Home Page — Mobile (375px)
├── 📄 Shop Page — Desktop
├── 📄 Product Page — Desktop
└── 📄 ... (altri flow)
```

### 4.2 Variable Collections (in Figma)

```
Collection: "Primitives"
  Mode: "value" (singolo mode)
  Groups:
    colors/
      blue/100..900
      purple/100..900
      green/100..900
      red/100..900
      gray/100..900
      black, white
    spacing/
      025 (1px), 050 (2px), 100 (4px), 200 (8px), 300 (12px),
      400 (16px), 600 (24px), 800 (32px), 1200 (48px), 1600 (64px)
    radius/
      050 (2px), 100 (4px), 200 (8px), 300 (12px), full (9999px)
    typography/
      family/sans, family/mono
      weight/regular, weight/medium, weight/semibold, weight/bold
      scale/01..08 (12px..72px)

Collection: "Semantic"
  Modes: "light", "dark" (+ "brand-A", "brand-B" se necessario)
  Groups:
    color/
      action/primary, action/hover, action/disabled
      surface/primary, surface/secondary, surface/elevated
      on-surface/primary, on-surface/secondary, on-surface/disabled
      border/default, border/strong
      feedback/success, feedback/error, feedback/warning, feedback/info
    typography/
      heading/font, heading/weight, heading/size-base, heading/size-lg, heading/size-sm
      body/font, body/weight, body/size-base, body/size-lg, body/size-sm
```

### 4.3 Naming Convention Figma

| Tipo | Pattern | Esempio |
|---|---|---|
| Variable | `category/subcategory/name` | `color/action/primary` |
| Component | `Page > Frame > Component Name` | Buttons > Primary > Button |
| Component Property | `PascalCase` | `Variant`, `Size`, `Disabled`, `HasIcon` |
| Style (text) | `category/name` | `heading/h1`, `body/base` |

---

## 5. Struttura consigliata — Repository Lit

### 5.1 Struttura completa

```
figma-testing/
├── .github/
│   ├── copilot-instructions.md        # Regole globali (già presente)
│   ├── instructions/
│   │   └── styling-rules.instructions.md
│   ├── skills/
│   │   ├── extract-tokens/SKILL.md
│   │   ├── figma-to-component/SKILL.md
│   │   ├── figma-alignment-check/SKILL.md  # ← audit Figma vs codice
│   │   └── code-connect-sync/SKILL.md      # ← NUOVO: skill per sync CC
│   └── DS-STRATEGY.md                 # Questo documento
│
├── src/
│   ├── index.ts                        # Public API barrel
│   ├── main.ts                         # Dev server entry point
│   │
│   ├── tokens/
│   │   ├── index.ts
│   │   ├── colors.ts                   # Generated from Figma vars
│   │   ├── typography.ts
│   │   ├── spacing.ts
│   │   ├── shadows.ts                  # ← NUOVO
│   │   ├── radius.ts                   # ← NUOVO
│   │   └── temp-outputs/               # Raw MCP extraction data
│   │
│   ├── styles/
│   │   └── globals.css                 # Single CSS file: tokens + reset + components
│   │
│   ├── icons/                          # ← NUOVO: generated from Figma
│   │   ├── index.ts
│   │   └── *.ts                        # Icon components (Lit SVG wrappers)
│   │
│   ├── primitives/
│   │   ├── index.ts
│   │   ├── button/
│   │   │   ├── button.ts              # Lit component
│   │   │   ├── button.figma.ts        # Code Connect
│   │   │   ├── button.test.ts         # Vitest
│   │   │   ├── button.stories.ts      # Storybook
│   │   │   ├── index.ts              # Re-export
│   │   │   └── temp-outputs/          # MCP extraction
│   │   ├── input/
│   │   ├── badge/
│   │   ├── text/
│   │   └── ...
│   │
│   ├── composites/
│   │   ├── index.ts
│   │   ├── product-card/
│   │   │   ├── product-card.ts
│   │   │   ├── product-card.figma.ts
│   │   │   ├── product-card.test.ts
│   │   │   ├── product-card.stories.ts
│   │   │   ├── index.ts
│   │   │   └── temp-outputs/
│   │   └── ...
│   │
│   ├── sections/                       # ← NUOVO: Sezioni pagina riutilizzabili
│   │   ├── index.ts
│   │   ├── header/
│   │   ├── footer/
│   │   ├── hero/
│   │   ├── features-bar/
│   │   └── ...
│   │
│   ├── layouts/
│   │   ├── index.ts
│   │   ├── container/
│   │   └── grid/
│   │
│   ├── pages/
│   │   ├── index.ts
│   │   └── home-page/
│   │
│   ├── figma/                          # ← NUOVO: Code Connect globale
│   │   ├── icons/icons.figma.ts        # Auto-generated icon mappings
│   │   └── ...
│   │
│   ├── utils/
│   │   ├── index.ts
│   │   └── cn.ts
│   │
│   └── test/
│       └── setup.ts
│
├── scripts/                            # ← NUOVO: Automation
│   ├── sync-tokens.ts                  # MCP → CSS vars + TS tokens
│   ├── sync-icons.ts                   # MCP → Icon components
│   └── sync-code-syntax.ts             # Generate codeSyntax JS for Figma console
│
├── figma.config.json                   # ← NUOVO: Code Connect config
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

### 5.2 Token Pipeline (MCP-based)

```
1. MCP get_variable_defs       → src/tokens/temp-outputs/variable-defs.json
2. scripts/sync-tokens.ts      → Parsa JSON, genera:
   a. src/styles/globals.css   → CSS custom properties (:root + .dark)
   b. src/tokens/colors.ts     → JS/TS export
   c. src/tokens/typography.ts
   d. src/tokens/spacing.ts
3. Verifiche:
   a. npx tsc --noEmit
   b. Visual regression test
```

### 5.3 CSS Architecture in globals.css

```css
/* 1. Token Primitives */
:root {
  /* Colors — Primitive palette */
  --ds-color-blue-100: #DBEAFE;
  --ds-color-blue-500: #3B82F6;
  /* ... */

  /* Spacing — 4px scale */
  --ds-space-1: 0.25rem;
  --ds-space-2: 0.5rem;
  /* ... */

  /* Typography — Scale */
  --ds-font-size-xs: 0.75rem;
  /* ... */

  /* Radius */
  --ds-radius-sm: 0.25rem;
  /* ... */

  /* Shadows */
  --ds-shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  /* ... */
}

/* 2. Token Semantics (theme-switchable) */
:root {
  --ds-color-action: var(--ds-color-blue-500);
  --ds-color-surface: #ffffff;
  --ds-color-on-surface: #18181b;
  --ds-color-border: #e4e4e7;
  /* ... */
}
.dark {
  --ds-color-action: var(--ds-color-blue-300);
  --ds-color-surface: #09090b;
  /* ... */
}

/* 3. CSS Reset */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

/* 4. Base Typography */
body { font-family: var(--ds-font-sans); /* ... */ }

/* 5. Component Styles — one section per component */

/* ---------- ds-button ---------- */
.ds-button { /* ... */ }
.ds-button--primary { /* ... */ }
.ds-button--secondary { /* ... */ }
.ds-button--sm { /* ... */ }
.ds-button--md { /* ... */ }
.ds-button--lg { /* ... */ }

/* ---------- ds-input ---------- */
.ds-input { /* ... */ }
/* ... */
```

---

## 6. Prompt/Skill operativi per Figma MCP

### 6.1 Estrazione Tokens e mapping verso CSS custom properties

**Trigger**: "sync tokens", "extract tokens", "update colors from Figma"

```
Workflow:
1. get_variable_defs(fileKey)
   → Salva temp-outputs/variable-defs.json
2. Cross-validate con get_design_context su un componente noto
3. Parsing:
   - Identifica collections (Primitives vs Semantic)
   - Per ogni variabile:
     a. Figma name "color/blue/500" → CSS name "--ds-color-blue-500"
     b. Resolve value per mode "light" → hex "#3B82F6"
     c. Resolve value per mode "dark" → hex (se aliased, resolve alias)
4. Genera/aggiorna:
   a. globals.css → :root { --ds-color-blue-500: #3B82F6; }
   b. globals.css → .dark { --ds-color-blue-500: #... } (se mode dark)
   c. colors.ts → export const colors = { blue: { 500: "#3B82F6" } }
5. Verifica: npx tsc --noEmit
6. Salva delta in temp-outputs/token-diff.md
```

### 6.2 Audit di consistenza (colori, typo, spacing)

**Trigger**: "audit tokens", "check consistency", "figma alignment check"

```
Workflow:
1. get_variable_defs(fileKey) → Figma tokens correnti
2. Leggi src/styles/globals.css → CSS tokens correnti
3. Leggi src/tokens/*.ts → TS tokens correnti
4. Confronta TUTTE e 3 le fonti:
   - Token in Figma ma non in CSS → MISSING
   - Token in CSS ma non in Figma → ORPHAN (potenziale drift)
   - Token con valore diverso → MISMATCH
   - Token in CSS ma non in TS → SYNC NEEDED
5. Report:
   ✅ Aligned: 47 tokens
   ⚠️ Mismatch: --ds-color-accent (CSS: #0ea5e9, Figma: #25DAC5)
   ❌ Missing: --ds-shadow-lg (in Figma, non in CSS)
   🗑️ Orphan: --ds-color-gray-5 (in CSS, non in Figma)
```

### 6.3 Generazione specifica per componente

**Trigger**: URL Figma di un componente, "create component from Figma"

```
Fase 1 — Extraction:
1. get_variable_defs → tokens usati
2. get_metadata → struttura XML, dimensioni
3. get_screenshot → visual reference
4. get_design_context → code reference
5. get_code_connect_map → check se esiste già
6. Salva tutto in component/temp-outputs/
7. STOP — checkpoint di review

Fase 2 — Implementation:
8. Leggi tutti i file di Fase 1
9. Mappa Figma properties → Lit @property decorators
10. Mappa Figma tokens → CSS custom properties
11. Scrivi CSS in globals.css
12. Scrivi Lit component
13. Scrivi Code Connect file (.figma.ts)
14. Scrivi test file
15. Scrivi story file (se ha varianti)
16. Esporta da barrel files
17. add_code_connect_map → collega a Figma
18. Verifica: tsc + vitest
```

### 6.4 Confronto frame: design vs implementazione

**Trigger**: "check alignment", "compare design vs code", URL Figma di una pagina

```
Workflow:
1. get_screenshot(nodeId) → descrizione visuale del frame Figma
2. get_metadata(nodeId) → dimensioni, posizioni, gerarchie esatte
3. get_design_context(nodeId) → reference code
4. Leggi il componente implementato (*.ts + globals.css)
5. Confronta:
   - Colori usati vs token mapping
   - Spacing (gap, padding) vs CSS
   - Typography (size, weight, line-height) vs CSS
   - Layout (flex vs grid, alignment)
   - Dimensioni (width, height, aspect-ratio)
6. Report con delta specifici:
   Issue: Hero padding è 100px in Figma, 64px (--ds-space-16) in CSS
   Fix: Usare var(--ds-space-hero-padding) custom token con 100px
```

### 6.5 Generazione bulk icons

**Trigger**: "sync icons", "generate icons from Figma"

```
Workflow:
1. search_design_system("icon") → trova tutti i componenti icon nel DS
2. Per ogni icona:
   a. get_design_context → SVG path data
   b. Genera Lit component wrapper: svg template literal
3. Genera src/icons/index.ts (barrel)
4. Genera src/figma/icons/icons.figma.ts (Code Connect bulk)
```

### 6.6 Sync Code Connect in batch

**Trigger**: "sync code connect", "publish code connect"

```
Workflow:
1. Lista tutti i componenti in src/primitives/ e src/composites/
2. Per ogni componente che ha un .figma.ts:
   a. Verifica che il file sia aggiornato (properties match)
   b. Verifica che documentUrlSubstitutions siano configurate
3. Esegui: npx figma connect publish
4. Report: N componenti pubblicati, M errori
```

---

## 7. Roadmap di implementazione

### Fase 0 — Fondamenta (prerequisiti)

- [ ] Verificare/configurare Figma file con Variable Collections (Primitives + Semantic + modes)
- [ ] Installare `@figma/code-connect` come devDependency
- [ ] Creare `figma.config.json` con parser HTML e documentUrlSubstitutions
- [ ] Aggiungere `"@figma/code-connect/figma-types"` al tsconfig.json types
- [ ] Creare cartelle: `src/sections/`, `src/icons/`, `src/figma/`, `scripts/`

### Fase 1 — Token Sync

- [ ] Estrarre tokens reali da Figma via MCP `get_variable_defs`
- [ ] Aggiornare `globals.css` con valori reali (sostituire placeholder)
- [ ] Aggiornare `src/tokens/*.ts` con valori reali
- [ ] Aggiungere tokens mancanti: shadows, radius
- [ ] Implementare dark mode con valori reali
- [ ] Validare con audit skill

### Fase 2 — Primi Primitives

- [ ] Button (il componente "Hello World" del DS)
- [ ] Text (heading/body/label/link)
- [ ] Input (text, select, checkbox, radio)
- [ ] Badge / Tag
- [ ] Icon (sistema + bulk sync)
- [ ] Per ognuno: component + Code Connect + test + story

### Fase 3 — Layout & Sections

- [ ] Header (responsive: hamburger su mobile)
- [ ] Footer (responsive: stack su mobile)
- [ ] Hero (varianti)
- [ ] CardGrid section
- [ ] Per ognuno: component + Code Connect + test + story

### Fase 4 — Composites & Pages

- [ ] ProductCard, PricingCard, ecc.
- [ ] Form compositions
- [ ] Home Page (composizione di sections)
- [ ] Shop Page
- [ ] Test visual a 375px, 768px, 1440px

### Fase 5 — Multi-tema & Scale

- [ ] Aggiungere brand themes (data-theme attribute)
- [ ] Validare tutti i componenti con ogni tema
- [ ] Setup CI/CD: publish Code Connect, npm publish, deploy Storybook
- [ ] Documentazione contribution guide

---

## Appendice A — Mapping Figma Variable Types → CSS/Lit

| Figma Variable Type | CSS Output | Lit Usage |
|---|---|---|
| Color | `--ds-color-*: #hex` | `var(--ds-color-*)` in template class |
| Number (spacing) | `--ds-space-*: Nrem` | `var(--ds-space-*)` |
| Number (radius) | `--ds-radius-*: Nrem` | `var(--ds-radius-*)` |
| Number (font-size) | `--ds-font-size-*: Nrem` | `var(--ds-font-size-*)` |
| Number (font-weight) | `--ds-font-weight-*: N` | `var(--ds-font-weight-*)` |
| Number (line-height) | `--ds-line-height-*: N` | `var(--ds-line-height-*)` |
| String (font-family) | `--ds-font-*: "name", fallback` | `var(--ds-font-*)` |
| Boolean | N/A | Component variant property |

## Appendice B — SDS Component List vs Our Implementation Priority

| SDS Component | Priority | Notes |
|---|---|---|
| Button, IconButton | P0 | Fondamentale per tutto |
| Text (Heading, Body, etc.) | P0 | Typography system |
| Input, Select, Textarea | P0 | Forms |
| Checkbox, Radio, Switch | P1 | Forms advanced |
| Avatar, AvatarGroup | P1 | Social/profile |
| Badge, Tag | P1 | Labels/filters |
| Card | P0 | Content display |
| Dialog | P2 | Overlay |
| Menu | P2 | Navigation |
| Accordion | P2 | Content toggle |
| Table | P2 | Data display |
| Tabs | P1 | Navigation |
| Pagination | P1 | Navigation |
| Notification | P2 | Feedback |
| Tooltip | P2 | Help |
| Slider | P2 | Input range |
| Search | P1 | Input specialized |

> P0 = blocca le pagine, P1 = necessario per flussi completi, P2 = nice-to-have
