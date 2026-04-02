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
| `get_design_context` | Returns code-ready design context | When you need to see how tokens are applied in context |
| `search_design_system` | Search design libraries for variables/styles | Find all tokens across connected libraries |
| `get_screenshot` | Screenshot of selection | Verify visual appearance of token usage |
| `create_design_system_rules` | Generate DS-aware rules file | Run once to create alignment rules for the project |

## Procedure

### Step 1 — Get Variable Definitions
Call `get_variable_defs` on the Figma file/selection. This returns the **exact** variable names and resolved values. This is the most reliable source for tokens.

If you also need to see how tokens are used in context, supplement with `get_design_context`.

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

### Step 5 — Verify Consistency
- CSS custom properties in `globals.css` must match TypeScript token files
- All color values must be in both places
- No raw hex values should exist in component files

## Token File Locations

| Token Type | CSS Location | TS Location |
|---|---|---|
| Colors | `src/styles/globals.css` → `@theme inline` | `src/tokens/colors.ts` |
| Typography | `src/styles/globals.css` → `@theme inline` | `src/tokens/typography.ts` |
| Spacing | Tailwind defaults + overrides | `src/tokens/spacing.ts` |

### Step 6 — Update Lessons Learned
If any issues were encountered and resolved during token extraction, update `.github/skills/extract-tokens/references/lessons-learned.md`.
