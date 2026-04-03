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
- **Shared elements**: Does this design contain UI patterns shared across other pages (headers, footers, nav bars)? If so, extract them as reusable DS components FIRST.
- **Variants**: Map Figma component properties → CVA variants
- **Tokens**: Map Figma variables → existing semantic tokens in `src/styles/globals.css`
- **States**: hover, focus, disabled, active → Tailwind state modifiers
- **Sizes**: Map Figma size variants → CVA size variants

### Step 5a — Extract Shared Components (CRITICAL for pages)
Before building a page, scan the design for elements that appear across multiple pages:
1. **Header/Footer/Nav**: Check if `src/layouts/` already has shared components. If not, extract them first.
2. **Repeated patterns**: Breadcrumbs, pagination, feature bars, filter bars — create as DS primitives/composites.
3. **Never duplicate**: If a similar component exists in another page, extract it to the DS and share it.
4. Compose the page FROM the extracted DS components, don't inline everything.

### Step 5a2 — Responsive Layout Strategy (CRITICAL)
Figma frames use a fixed canvas width (typically 1440px). This is the **desktop reference** — NOT a fixed CSS width. **NEVER** translate this directly to `w-[1440px]`.

**Breakpoint strategy** — Figma design = `xl`/`2xl` reference. Scale down for smaller viewports:

| Breakpoint | Width | Target |
|---|---|---|
| base | <640px | Mobile portrait |
| `sm:` | 640px | Mobile landscape |
| `md:` | 768px | Tablet |
| `lg:` | 1024px | Small desktop |
| `xl:` | 1280px | Desktop |
| `2xl:` | 1536px | Large desktop |

Design **mobile-first**: base classes = mobile, add `md:`, `lg:`, `xl:` for larger screens.

**DS components** (primitives, composites, layouts):
- MUST use `w-full` — they fill their parent container.
- Internal layout uses **flexbox** (`flex`, `justify-between`, `gap-*`) — NOT absolute pixel positioning.
- Fixed heights (e.g., `h-[100px]`) are acceptable for atomic components (Header, Banner, FilterBar).
- **Page sections** (product grids, content areas): MUST use **auto height** driven by content — `py-12 lg:py-16`, NOT `h-[1084px]`.

**Spacing & padding**:
- **Prefer Tailwind scale** for standard values: `gap-8` (32px) not `gap-[32px]`, `px-6` (24px) not `px-[24px]`.
- **Use responsive padding** at container level: `px-4 md:px-8 lg:px-12 xl:px-[100px]` — NOT just `px-[100px]`.
- Arbitrary `[Npx]` values are acceptable ONLY for Figma measurements that don't align to the Tailwind 4px/8px scale.

**Page containers**:
- Use `w-full max-w-[1440px] mx-auto` — responsive width capped at the design reference.
- Prefer using the `<Container>` layout primitive to avoid repeating this pattern.

**Responsive grids**:
- ALWAYS add breakpoints: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6` — NEVER hardcoded `grid-cols-4`.
- Card/item children MUST use `w-full` — NEVER fixed `w-[285px]`.

**Horizontal layout patterns**:
```tsx
// WRONG — hardcoded Figma width
<header className="w-[1440px]">
  <div className="absolute left-[54px]">Logo</div>
  <nav className="absolute left-[505px]">Nav</nav>
  <div className="absolute right-[100px]">Actions</div>
</header>

// CORRECT — flexbox, fills parent, responsive
<header className="flex w-full items-center px-4 md:px-8 xl:px-[54px]">
  <a className="shrink-0">Logo</a>
  <nav className="mx-auto flex gap-8 lg:gap-[75px]">Nav</nav>
  <div className="shrink-0 flex gap-6 lg:gap-[45px]">Actions</div>
</header>
```

**When to use absolute positioning vs flexbox**:
- **Absolute**: Overlays on images (badges, hover states), decorative elements
- **Flexbox**: All content layout (header rows, footer columns, toolbar groups, card content)
- **Grid**: Product grids, category grids (use responsive `grid-cols-*` with `gap-*`)

### Step 5a3 — Use Layout Primitives
Before writing inline layout classes, check if a layout primitive exists in `src/layouts/`:
- **Container** — wraps sections in `w-full max-w-[1440px] mx-auto` with responsive padding. Use instead of repeating the pattern manually.
- **Grid** — responsive column grid with breakpoint props (`cols`, `md`, `lg`). Use instead of hardcoded `grid grid-cols-4`.

If a layout primitive doesn't exist yet and the pattern would be repeated across 2+ page sections, create it first.

### Step 5b — Convert Coordinates (CRITICAL for pages/layouts)
The Figma MCP returns positions in the **full-page coordinate system** (e.g., `top-[3500px]` is 3500px from page origin). For per-section components, you MUST convert to section-relative coordinates:

1. From `get_metadata`, note each section's page-y origin (e.g., Share section at y=3500).
2. For every child element: `relative_top = child_page_y - section_page_y`, `left = child_page_x` (relative to viewport x=0).
3. Record exact `width` and `height` for every element — never approximate.
4. For sections with negative x values (overflow), use `overflow-hidden` on the container.
5. Use `position: absolute` with exact px values for complex layouts (masonry, overlapping images). **NEVER** approximate with flexbox gaps.
6. **Color usage by layer**: Use **semantic tokens** (`bg-primary`, `text-foreground`) in DS components (primitives, composites, layouts). Exact hex values from Figma (`text-[#3A3A3A]`) are acceptable ONLY in **page-level compositions** for one-off colors not worth tokenizing. If a hex value matches an existing token, use the token.
7. Document the coordinate math in code comments. **NEVER write a position/size without showing the derivation math in a comment** (e.g., `// 582 - 428 - 130 = 24`).

### Step 5c — Check ALL Instances for Interaction States (CRITICAL)
When `get_design_context` returns multiple instances of a component (e.g., product cards), **scan every instance** for different visual states:
- Look for layers named "Pop Up", "Overlay", "Hover", "Active", "Selected" in any instance.
- If a component is interactive (card, button, link), always check: does ANY instance show a hover, active, or disabled state?
- Extract the hover state design and implement it with CSS (`group-hover:`, `:hover`, etc.).

### Step 5d — Form Elements Need Explicit Sizes
HTML form elements (`<input>`, `<textarea>`, `<select>`) have browser-default sizes that NEVER match Figma. Always:
- Extract explicit `width` from the Figma underline/border span.
- Set explicit `height` if the Figma element has a defined height.
- Never rely on browser defaults for form element sizing.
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
3. `<name>.stories.tsx` — Storybook stories (**only if the component meets story criteria**, see below)
4. `index.ts` — Re-export

### Step 8b — Storybook Story Criteria
Create stories ONLY when the component has:
- Visual **variants** (size, color, state) worth showcasing
- **Interactive states** (disabled, loading, error, active)
- **Data-driven props** that produce visually different outputs
- **Edge cases** (long text, empty state, overflow)

Do NOT create stories for:
- Components with a single fixed appearance and no variants
- Components with no props (or only `className`/`children`)
- Page-level compositions that are just wrappers of other components

### Step 9 — Update Barrel Exports
1. Add export to the category barrel (e.g., `src/primitives/index.ts`)
2. Add export to the main barrel (`src/index.ts`)
3. **NEVER remove or replace existing exports** — only ADD new ones

### Step 9b — Update Entry Point (pages only)
When adding a new page:
1. **NEVER replace the existing page** in `main.tsx` — implement routing to coexist with existing pages.
2. Use hash-based routing or react-router to support multiple views.
3. If the project has no router yet, add hash-based routing (`window.location.hash` + `hashchange` listener).

### Step 10 — Map Back to Figma
Call `add_code_connect_map` to link the new component back to the Figma node. This improves future extractions — the MCP server will know this component exists.

### Step 11 — Verify
- Run `npm test` to ensure tests pass
- Compare the rendered output against the screenshot from Step 1
- Check that the component uses only semantic tokens (no raw colors)
- Verify accessibility: semantic HTML, focus indicators, aria attributes

### Step 11b — Interaction Audit (CRITICAL for pages/layouts)
After visual implementation is complete, perform a mandatory **interaction audit**:

1. **Scan every section** for interactive UI patterns:
   - Carousel/Slider → needs `useState` for index, `translateX`/`scrollLeft` sliding, dot/arrow handlers, optional auto-play
   - Tabs → needs `useState` for active tab, conditional rendering
   - Accordion/FAQ → needs `useState` for open items, animated height transitions
   - Dropdown/Select → needs `useState` for open/closed, click-outside to close
   - Modal/Dialog → needs `useState` for visibility, focus trap, escape key handler
   - Form validation → needs validation state, error messages, submit handler
   - Infinite scroll/Pagination → needs page state, data fetching

2. **For each detected pattern**, implement the corresponding JavaScript behavior. Figma shows the VISUAL design; the INTERACTION design must be inferred from the UI pattern type.

3. **Test all interactions**: click handlers work, transitions are smooth, keyboard navigation functions, state changes reflect visually.

### Step 11c — Inner Content Layout Rule (CRITICAL)
After verifying positions:

- **Absolute positioning** is for placing CONTAINERS on their parent (e.g., overlay at `bottom-[24px] left-[24px]` on an image).
- **Flexbox layout** is for content INSIDE containers (text, icons, labels inside an overlay box, card, or badge).
- NEVER use `absolute top-[Npx]` for text inside small boxes — font rendering varies across browsers. Use `flex flex-col justify-center gap-[Npx]` instead.
- Convert Figma pixel offsets to padding/gap for inner content: `padding-top = row1_y`, `gap = row2_y - row1_y - row1_height`.

### Step 11d — Dynamic Indicators / Tab Bars
When implementing dot indicators, tab bars, or any element where the active item changes visual size:

- Use **flex with gap** instead of absolute pixel positioning from Figma.
- Compute gap: `gap = next_position - current_position - current_width`.
- This ensures correct spacing regardless of which item is active.
- Example: Figma dots at 0, 47, 78, 109 with active=27px → `gap = 47 - 27 = 20px`.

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
