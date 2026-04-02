---
name: figma-to-component
description: 'Create a design system component from a Figma link. Use when: building a new component from Figma, extracting design tokens, creating primitives or composites from a Figma frame or selection. Triggers: Figma URL, "create component from Figma", "extract component", "new primitive", "new composite".'
argument-hint: 'Paste a Figma URL to create a component from the design'
---

# Figma to Component

## When to Use
- User shares a Figma URL and wants a new component
- Creating a new primitive or composite from a design
- Extracting design tokens from a Figma frame

## Available Figma MCP Tools Reference
These are the Figma MCP tools relevant to component creation:

| Tool | Purpose | When to use |
|---|---|---|
| `get_design_context` | Returns code-ready design context (default: React + Tailwind) | **Always** — primary tool for extracting component structure |
| `get_screenshot` | Takes a screenshot of the selection | **Always** — preserves layout fidelity, use to verify visual accuracy |
| `get_variable_defs` | Returns variables/styles (colors, spacing, typography) | When extracting tokens or checking which design tokens are used |
| `get_metadata` | Sparse XML with layer IDs, names, types, positions, sizes | For **large/complex designs** — get an outline first, then call `get_design_context` on specific parts |
| `get_code_connect_map` | Maps Figma node IDs to existing code components | Check if the component **already exists** in the codebase before creating |
| `add_code_connect_map` | Links a Figma node to a code component | **After creating** a component — map it back so future extractions reuse it |
| `search_design_system` | Search design libraries for components/variables/styles | Check if there are existing design system components to reuse |
| `create_design_system_rules` | Creates instruction/rule files for design-to-code alignment | Run once during initial setup to generate DS-aware rules |

## Procedure

### Step 1 — Screenshot First
Call `get_screenshot` on the Figma node to get a visual reference. This helps verify layout fidelity later.

### Step 2 — Check for Existing Mappings
Call `get_code_connect_map` to check if this Figma component already has a code mapping. If so, update instead of creating a new component.

### Step 3 — Get the Design Context
Call `get_design_context` with the `fileKey` and `nodeId` extracted from the URL.

URL format: `figma.com/design/:fileKey/:fileName?node-id=:nodeId`
- Convert `-` to `:` in nodeId (e.g., `12-34` → `12:34`)
- For branch URLs, use branchKey as fileKey
- The default output is React + Tailwind — which matches our stack

For **large designs**, first call `get_metadata` to get the structure outline, then call `get_design_context` on specific sub-nodes to stay within context limits.

### Step 4 — Get Variable Definitions
Call `get_variable_defs` to extract the exact tokens (colors, spacing, typography) used in the design. This ensures precise token mapping.

### Step 5 — Analyze the Design
From the Figma responses, identify:
- **Component type**: Is this a primitive (single element) or composite (multiple primitives)?
- **Variants**: Map Figma component properties → CVA variants
- **Tokens**: Map Figma variables → existing semantic tokens in `src/styles/globals.css`
- **States**: hover, focus, disabled, active → Tailwind state modifiers
- **Sizes**: Map Figma size variants → CVA size variants

### Step 6 — Check for New Tokens
If the Figma design uses colors/values NOT yet in `src/styles/globals.css`:
1. Add the new CSS custom property to `src/styles/globals.css` under `@theme inline`
2. Add the corresponding value to the TypeScript token file (`src/tokens/colors.ts`, etc.)

### Step 7 — Determine Component Location
- Base UI element → `src/primitives/<name>/`
- Built from multiple primitives → `src/composites/<name>/`
- Layout/structural → `src/layouts/<name>/`

### Step 8 — Create the Component
Follow the exact pattern from [component-pattern.md](./references/component-pattern.md).

Create these files:
1. `<name>.tsx` — Component implementation with CVA
2. `<name>.test.tsx` — Tests (render, variants, ref forwarding, a11y)
3. `index.ts` — Re-export

### Step 9 — Update Barrel Exports
1. Add export to the category barrel (e.g., `src/primitives/index.ts`)
2. Add export to the main barrel (`src/index.ts`)

### Step 10 — Map Back to Figma
Call `add_code_connect_map` to link the new component back to the Figma node. This improves future extractions — the MCP server will know this component exists.

### Step 11 — Verify
- Run `npm test` to ensure tests pass
- Compare the rendered output against the screenshot from Step 1
- Check that the component uses only semantic tokens (no raw colors)
- Verify accessibility: semantic HTML, focus indicators, aria attributes

### Step 12 — Update Lessons Learned
If any issues were encountered and resolved during this process, update `.github/skills/figma-to-component/references/lessons-learned.md` with the problem and solution.

## Variant Mapping Reference

| Figma Property | CVA Variant |
|---|---|
| Style / Type | `variant` (default, secondary, destructive, outline, ghost) |
| Size | `size` (sm, md, lg) |
| State | Native HTML + Tailwind (disabled, hover:, focus-visible:) |
| Icon position | Handled via children composition, not variants |

## Token Mapping Reference

| Figma Token | Tailwind Class |
|---|---|
| Primary color | `bg-primary`, `text-primary-foreground` |
| Secondary color | `bg-secondary`, `text-secondary-foreground` |
| Accent color | `bg-accent`, `text-accent-foreground` |
| Destructive color | `bg-destructive`, `text-destructive-foreground` |
| Muted/subtle | `bg-muted`, `text-muted-foreground` |
| Background | `bg-background`, `bg-card` |
| Border | `border-border`, `border-input` |
| Focus ring | `ring-ring` |
