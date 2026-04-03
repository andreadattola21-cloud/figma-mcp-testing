---
name: extract-tokens
description: 'Extract and sync design tokens from Figma to the design system. Use when: updating colors, typography, spacing, or other design tokens from Figma. Triggers: "extract tokens", "sync tokens", "update colors from Figma", "update typography", "design tokens".'
argument-hint: 'Paste a Figma URL to extract design tokens'
---

# Extract Design Tokens from Figma

## When to Use
- Syncing design tokens from Figma to the codebase
- Adding new color/typography/spacing values
- Initial token extraction for a new design system

## Available Figma MCP Tools for Token Extraction

| Tool | Purpose | When to use |
|---|---|---|
| `get_variable_defs` | Returns variables and styles (colors, spacing, typography) | **Primary tool** — extracts exact token names and values |
| `get_design_context` | Returns code-ready design context | **Cross-validation** — see how tokens are applied in context |
| `get_metadata` | Exact measurements, positions, hierarchy | **Cross-validation** — verify spacing/sizing values |
| `get_screenshot` | Screenshot of selection | **Cross-validation** — verify visual appearance |
| `search_design_system` | Search design libraries for variables/styles | Find all tokens across connected libraries |

## Procedure

### Step 0 — Save Raw Outputs
Before processing any data, create a `temp-outputs/` directory to save raw extraction files. This provides debugging traceability and prevents re-extraction if something goes wrong:
```
src/tokens/temp-outputs/
├── variable-defs.json    # Raw from get_variable_defs
├── design-context.tsx    # Raw from get_design_context (optional)
└── metadata.xml          # Raw from get_metadata (optional)
```

### Step 1 — Get Variable Definitions (Primary Source)
Call `get_variable_defs` on the Figma file/selection. This returns the **exact** variable names and resolved values. Save raw output to `temp-outputs/variable-defs.json`.

**Cross-validate**: Also call `get_design_context` to see how tokens are used in the actual code output. Compare color hex values between both sources — if they disagree, investigate before proceeding.

Use `search_design_system` to find tokens across all connected libraries if the file uses shared libraries.

### Step 2 — Map to Semantic Names
Convert Figma token names to semantic design system names:

| Figma Name Pattern | DS Semantic Name |
|---|---|
| Primary/Main brand color | `primary` |
| Secondary/Supporting color | `secondary` |
| Accent/CTA color | `accent` |
| Error/Danger color | `destructive` |
| Subtle/Disabled color | `muted` |
| Background colors | `background`, `card` |
| Text colors | `foreground`, `*-foreground` |
| Border colors | `border`, `input` |

### Step 3 — Update CSS Custom Properties
Edit `src/styles/globals.css` — update values under `@theme inline`:

```css
@theme inline {
  --color-primary: <extracted-value>;
  --color-primary-foreground: <extracted-value>;
  /* ... */
}
```

### Step 4 — Update TypeScript Token Files
Update the corresponding files in `src/tokens/`:
- `colors.ts` — Color values
- `typography.ts` — Font families, sizes, weights
- `spacing.ts` — Spacing scale

### Step 4b — Extract Spacing Tokens
Figma designs contain recurring spacing values (padding, gaps, margins). Extract these and map to the Tailwind spacing scale:

1. **Identify recurring spacing values** from the Figma design (e.g., 16px, 24px, 32px, 48px, 100px for container padding).
2. **Map to Tailwind scale** where possible: 16px → `4`, 24px → `6`, 32px → `8`, 48px → `12`, 64px → `16`.
3. **Add custom spacing tokens** to `globals.css` under `@theme inline` for values not on the Tailwind scale that repeat across the design (e.g., container padding at desktop):
   ```css
   @theme inline {
     --spacing-container-sm: 1rem;      /* 16px — mobile */
     --spacing-container-md: 2rem;      /* 32px — tablet */
     --spacing-container-lg: 3rem;      /* 48px — small desktop */
     --spacing-container-xl: 6.25rem;   /* 100px — desktop */
   }
   ```
4. **Update `src/tokens/spacing.ts`** with the same values.
5. **Prefer Tailwind scale** (`gap-8`) over arbitrary values (`gap-[32px]`) when the value aligns to a standard step. Use arbitrary `[Npx]` only for values that don't align to the 4px/8px scale.

### Step 5 — Verify Consistency
- CSS custom properties in `globals.css` must match TypeScript token files
- All color values must be in both places
- No raw hex values should exist in component files
- **Cross-validate**: Compare extracted values against `get_design_context` output and `get_screenshot` description to ensure no token was missed or mismatched

### Step 5b — Keep Raw Outputs
**Do NOT delete the `temp-outputs/` folder.** These raw extraction files are invaluable for debugging when token values don't match the Figma design weeks later.

## Token File Locations

| Token Type | CSS Location | TS Location |
|---|---|---|
| Colors | `src/styles/globals.css` → `@theme inline` | `src/tokens/colors.ts` |
| Typography | `src/styles/globals.css` → `@theme inline` | `src/tokens/typography.ts` |
| Spacing | `src/styles/globals.css` → `@theme inline` + Tailwind defaults | `src/tokens/spacing.ts` |

### Step 6 — Update Lessons Learned
If any issues were encountered and resolved during token extraction, update `.github/skills/extract-tokens/references/lessons-learned.md`.
