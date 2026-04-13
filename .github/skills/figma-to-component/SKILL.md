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

## Component Size Guidelines (CRITICAL)
Before starting, verify the Figma selection is the right size:

| Size | Tokens | Examples | Quality |
|---|---|---|---|
| Small | <2K | Button, Card, Input, Badge, Header | Near pixel-perfect, 2–5 min |
| Medium | 2K–12K | Product card with elements, form sections | Very high, 5–10 min |
| Large | >12K | Complex widgets, dashboards | NOT recommended — split first |

**How to estimate**: Layer count >100 → consider splitting. Deep nesting increases complexity.

**Always prefer composition**: Break large designs into smaller, focused components first (Button, Card, Nav, Hero), then compose them together. Start with atomic components, build up to organisms.

## Available Figma MCP Tools Reference

| Tool | Purpose | When to use |
|---|---|---|
| `get_variable_defs` | Design system tokens (colors, typography, spacing) | **Always first** — foundation for CSS variables |
| `get_metadata` | Sparse XML: layer IDs, names, types, positions, sizes | **Always** — exact measurements and hierarchy |
| `get_screenshot` | Screenshot + visual description | **Always** — cross-validation and layout fidelity |
| `get_design_context` | Code-ready React + Tailwind reference | **Always** — layout patterns (flex/grid), reference code |
| `get_code_connect_map` | Maps Figma nodes to existing code components | **Always** — check if component already exists |
| `add_code_connect_map` | Links a Figma node to a code component | **After creating** — map it back for future reuse |
| `search_design_system` | Search design libraries for components/variables/styles | When checking for existing DS components to reuse |

**Multi-source cross-validation**: Use ALL tools systematically. One source can lie (wrong color, misleading screenshot). Five sources telling the same story = pixel-perfect confidence.

## Two-Phase Workflow

This skill uses a **two-phase workflow** that separates extraction from implementation:
- **Phase 1**: Extract ALL design data, save raw outputs, make ZERO code changes
- **Review Checkpoint**: STOP and review extracted data — catch problems before they become code
- **Phase 2**: Implement using saved data, validate at multiple breakpoints

This prevents the most common failure: generating code from incomplete or incorrect data.

---

## PHASE 1 — EXTRACTION (Read-Only, No Code Changes)

Purpose: Extract ALL design data from Figma and save raw outputs. Make **NO modifications** to source files.

### Step 1.1 — Create Output Directory
Create `temp-outputs/` inside the component folder:
```
src/<category>/<component-name>/temp-outputs/
```

This directory will hold 6 raw files:
- `variable-defs.json` — Raw design tokens
- `metadata.xml` — Raw measurements and hierarchy
- `screenshot-description.txt` — Visual reference description
- `design-context.tsx` — Raw generated reference code
- `code-connect-map.json` — Existing component mappings
- `MCP-SUMMARY.md` — OPTIONAL consolidated review helper

### Step 1.2 — Extract Design System
Call `get_variable_defs` on the Figma URL.
- Save raw output → `temp-outputs/variable-defs.json`
- Extract all colors as exact hex values, typography (font family, sizes, weights, line heights), spacing tokens
- **DO NOT modify CSS or token files yet**

### Step 1.3 — Get Structure and Measurements
Call `get_metadata` on the Figma URL.
- Save raw output → `temp-outputs/metadata.xml`
- Note section heights, container widths, component dimensions
- Identify layout patterns (grid vs flex)
- For large designs, use this output to identify sub-nodes for targeted `get_design_context` calls
- **DO NOT create component files yet**

### Step 1.4 — Capture Visual Reference
Call `get_screenshot` on the Figma URL.
- Save description → `temp-outputs/screenshot-description.txt`
- Document key visual elements and layout structure
- This is your sanity check during implementation

### Step 1.5 — Generate Design Context
Call `get_design_context` with `fileKey` and `nodeId` extracted from the URL.
- Save raw output → `temp-outputs/design-context.tsx`
- Set `forceCode: true` if design is large
- This is **reference code only** — do not use directly
- Note display types: `flex`, `grid`, or `block` for each section
- **DO NOT create component files yet**

URL format: `figma.com/design/:fileKey/:fileName?node-id=:nodeId`
- Convert `-` to `:` in nodeId (e.g., `12-34` → `12:34`)
- For branch URLs (`/branch/:branchKey/`), use branchKey as fileKey

### Step 1.6 — Check Code Connections
Call `get_code_connect_map` on the Figma URL.
- Save raw output → `temp-outputs/code-connect-map.json`
- Check if this component (or similar patterns) already exists in the codebase
- If a mapping exists, update the existing component instead of creating new

### Step 1.7 — STOP — Review Checkpoint

**⚠️ REVIEW CHECKPOINT — DO NOT PROCEED TO PHASE 2 WITHOUT REVIEW**

Cross-validate across ALL five data sources:

- [ ] All raw files saved successfully in `temp-outputs/`
- [ ] Colors match across `variable-defs.json` and `design-context.tsx`
- [ ] Measurements in `metadata.xml` are consistent with `design-context.tsx`
- [ ] Visual description from screenshot matches the structural data
- [ ] No extraction errors occurred
- [ ] No system files were modified

Optionally create `temp-outputs/MCP-SUMMARY.md` to consolidate findings:
```markdown
## Extraction Summary
### Colors: #FFFFFF, #000000, #3B82F6...
### Display: flex / grid
### Gaps: gap-[24px], gap-[30px]
### Padding: p-[16px], px-[100px]
### Key dimensions: 1440px container, 285px cards, 100px header
```

**Do NOT proceed until you've reviewed this data.** Spending 2 minutes reviewing extracted tokens can save hours of debugging mismatched colors.

---

## PHASE 2 — IMPLEMENTATION (After Review)

Purpose: Use extracted raw data to implement the component. Read from saved files, NOT from Figma again.

### Step 2.1 — Extract Exact Values from Phase 1 Files

**⚠️ MUST read ALL Phase 1 files and extract exact values BEFORE any code generation:**

1. Read `design-context.tsx`: Extract display type, gaps, padding (exact like `gap-[30px]` NOT `gap-6`)
2. Read `variable-defs.json`: Extract exact hex colors, font families, sizes
3. Read `metadata.xml`: Extract exact widths, heights, positions
4. Create extraction summary with exact values:

```
Display: flex
Gap: gap-[24px]
Padding: p-[16px]
Colors: #FFFFFF, #000000, #3B82F6
Font: Inter 400/500/600/700
```

**NO PROCEEDING until extraction is complete with EXACT values.**

### Step 2.2 — Analyze the Design

From the extraction data, identify:
- **Component type**: Primitive (single element) or composite (multiple primitives)?
- **Shared elements**: Patterns shared across pages? Extract as reusable DS components FIRST.
- **Variants**: Map Figma component properties → CVA variants
- **Tokens**: Map Figma variables → existing semantic tokens in `src/styles/globals.css`
- **States**: hover, focus, disabled, active → Tailwind state modifiers
- **Sizes**: Map Figma size variants → CVA size variants

#### Extract Shared Components (CRITICAL for pages)
Before building a page:
1. **Header/Footer/Nav**: Check if `src/layouts/` already has them. If not, extract first.
2. **Repeated patterns**: Breadcrumbs, pagination, feature bars — create as DS components.
3. **Never duplicate**: If a similar component exists, extract to DS and share.
4. Compose the page FROM extracted DS components, don't inline everything.

#### Check ALL Instances for Interaction States
When `get_design_context` returns multiple instances (e.g., product cards), **scan every instance** for different visual states:
- Look for layers named "Pop Up", "Overlay", "Hover", "Active", "Selected"
- Extract hover state design and implement with CSS (`group-hover:`, `:hover`, etc.)

#### Form Elements Need Explicit Sizes
HTML form elements have browser-default sizes that NEVER match Figma:
- Extract explicit `width` from the Figma underline/border span
- Set explicit `height` if defined in Figma
- Never rely on browser defaults

### Step 2.3 — Responsive Layout Strategy

Figma designs target a fixed canvas (typically 1440px). This is the **desktop reference** — NOT a fixed CSS width.

**Mobile-first approach**: Default classes = mobile, add `lg:` prefix for desktop. This matches CSS's natural cascade.

| Breakpoint | Width | Target |
|---|---|---|
| base | <640px | Mobile portrait |
| `sm:` | 640px | Mobile landscape |
| `md:` | 768px | Tablet |
| `lg:` | 1024px | Small desktop |
| `xl:` | 1280px | Desktop |
| `2xl:` | 1536px | Large desktop |

**⚠️ Display Type Consistency (CRITICAL)**:
The display property should NOT change between breakpoints unless Figma code shows different types:
- Both use `flex` → Keep `flex`, only change direction: `flex flex-col lg:flex-row`
- Both use `grid` → Keep `grid`, only change columns: `grid-cols-1 lg:grid-cols-3`
- Rare: `flex` on mobile, `grid` on desktop → Only if Figma explicitly shows it

**DS components** (primitives, composites, layouts):
- MUST use `w-full` — fill parent container
- Internal layout uses **flexbox** (`flex`, `justify-between`, `gap-*`) — NOT absolute pixel positioning
- Fixed heights (e.g., `h-[100px]`) acceptable for atomic components (Header, Banner, FilterBar)
- **Page sections**: MUST use **auto height** driven by content — `py-12 lg:py-16`, NOT `h-[1084px]`

**Spacing & padding**:
- **Prefer Tailwind scale** for standard values: `gap-8` (32px) not `gap-[32px]`
- **Use responsive padding** at container level: `px-4 md:px-8 lg:px-12 xl:px-[100px]`
- Arbitrary `[Npx]` only for Figma values not on the 4px/8px scale

**Page containers**: `w-full max-w-[1440px] mx-auto` — prefer `<Container>` layout primitive.

**Layout decisions**:
- **Flex**: One-dimensional flows (rows, columns, toolbars)
- **Grid**: Two-dimensional layouts needing row + column control (product grids, category grids)
- **Absolute**: Only for overlays on images, badges, decorative elements

```tsx
// WRONG — hardcoded Figma width
<header className="w-[1440px]">
  <div className="absolute left-[54px]">Logo</div>
</header>

// CORRECT — flexbox, fills parent, responsive
<header className="flex w-full items-center px-4 md:px-8 xl:px-[54px]">
  <a className="shrink-0">Logo</a>
  <nav className="mx-auto flex gap-8 lg:gap-[75px]">Nav</nav>
</header>
```

#### Use Layout Primitives
Check `src/layouts/` before writing inline layout classes:
- **Container** — `w-full max-w-[1440px] mx-auto` with responsive padding
- **Grid** — responsive column grid with breakpoint props (`cols`, `md`, `lg`)

If a layout primitive doesn't exist and the pattern repeats across 2+ sections, create it first.

### Step 2.4 — Convert Coordinates (CRITICAL for pages/layouts)
The Figma MCP returns positions in the **full-page coordinate system**. Convert to section-relative:

1. From `metadata.xml`, note each section's page-y origin
2. `relative_top = child_page_y - section_page_y`, `left = child_page_x`
3. Record exact `width` and `height` — never approximate
4. Sections with negative x values → `overflow-hidden` on container
5. Use `absolute` positioning for complex overlapping layouts
6. **Color usage**: **semantic tokens** in DS components; exact hex only in page-level compositions for one-off values
7. Document coordinate math in comments: `// 582 - 428 - 130 = 24`

### Step 2.5 — Check for New Tokens
If the Figma design uses colors/values NOT in `src/styles/globals.css`:
1. Add new CSS custom property under `@theme inline`
2. Add corresponding value to `src/tokens/colors.ts` (or typography/spacing)

### Step 2.6 — Determine Component Location
- Base UI element → `src/primitives/<name>/`
- Built from multiple primitives → `src/composites/<name>/`
- Layout/structural → `src/layouts/<name>/`

### Step 2.7 — Create the Component
Follow the exact pattern from [component-pattern.md](./references/component-pattern.md).

Create these files:
1. `<name>.tsx` — Component implementation with CVA
2. `<name>.test.tsx` — Tests (render, variants, ref forwarding, a11y)
3. `<name>.stories.tsx` — Storybook stories (**only if meets story criteria**, see below)
4. `index.ts` — Re-export

**⚠️ After ANY JSX edit, immediately check for compile errors before moving on.**

#### Storybook Story Criteria
Create stories ONLY when the component has:
- Visual **variants** (size, color, state) worth showcasing
- **Interactive states** (disabled, loading, error, active)
- **Data-driven props** that produce visually different outputs
- **Edge cases** (long text, empty state, overflow)

Do NOT create stories for fixed-appearance components or page-level compositions.

### Step 2.8 — Update Barrel Exports
1. Add export to the category barrel (e.g., `src/primitives/index.ts`)
2. Add export to the main barrel (`src/index.ts`)
3. **NEVER remove or replace existing exports** — only ADD new ones

#### Update Entry Point (pages only)
When adding a new page:
1. **NEVER replace the existing page** in `main.tsx`
2. Use hash-based routing (`window.location.hash` + `hashchange` listener)
3. Add route alongside existing pages

### Step 2.9 — Create Code Connect File (MANDATORY — SDS Pattern)

After creating the component, create a `.figma.tsx` Code Connect file that maps the Figma component to the React component using the `figma.connect()` API. This follows the [Figma Simple Design System (SDS)](https://github.com/figma/sds) reference pattern.

**File location**: `src/figma/<category>/ComponentName.figma.tsx`
- Primitives → `src/figma/primitives/Button.figma.tsx`
- Composites → `src/figma/compositions/ProductCard.figma.tsx`

**CRITICAL: Use the `figma.connect()` React parser API — NEVER the legacy template format.**
- Correct: `import figma from "@figma/code-connect"` + `figma.connect(Component, "URL", { props, example })`
- Wrong (legacy): `import figma from "figma"` + `instance.getString()`

**Step-by-step**:

1. **Add `documentUrlSubstitutions` entry** in `figma.config.json`:
```json
{
  "documentUrlSubstitutions": {
    "<FIGMA_COMPOSITES_PRODUCT_CARD>": "https://figma.com/design/FILE_KEY?node-id=NODE_ID"
  }
}
```
Convention: `<FIGMA_[PAGE_NAME]_[COMPONENT_NAME]>`.

2. **Create the `.figma.tsx` file**:
```tsx
import figma from "@figma/code-connect";
import { Button } from "primitives";

// Simple component with variants
figma.connect(Button, "<FIGMA_BUTTONS_BUTTON>", {
  props: {
    label: figma.string("Label"),
    variant: figma.enum("Variant", {
      Primary: "default",
      Secondary: "secondary",
    }),
    size: figma.enum("Size", {
      Small: "sm",
      Large: "lg",
    }),
    iconStart: figma.boolean("Has Icon Start", {
      true: figma.instance("Icon Start"),
      false: undefined,
    }),
    isDisabled: figma.enum("State", {
      Disabled: true,
    }),
  },
  example: ({ label, iconStart, ...props }) => (
    <Button onPress={() => {}} {...props}>
      {iconStart}
      {label}
    </Button>
  ),
});
```

**Property mapping API**:
- `figma.string("Label")` — text properties
- `figma.enum("Variant", { FigmaOptionName: "cva-value" })` — variant/enum properties
- `figma.boolean("Has Icon", { true: figma.instance("Icon"), false: undefined })` — conditions
- `figma.nestedProps("Text Heading", { text: figma.string("Text") })` — nested layer props
- `figma.children("Button Group")` or `figma.children(["Card", "Item"])` — slot composition
- `figma.instance("Icon")` — nested instance references

**Advanced patterns**:
- **Shared props**: `const sharedProps = { ... }` spread into multiple `figma.connect()` calls
- **Multiple connections per file**: Group all Cards in `Cards.figma.tsx`
- **Minimal connection** (no props): `figma.connect(Header, "<FIGMA_SECTIONS_HEADER>");`

**After creating the file**, publish to Figma with `npm run cc:publish`.

Reference: `src/figma/TEMPLATE-EXAMPLE.figma.tsx` for all patterns.

### Step 2.10 — Verify and Validate

**Code validation**:
- Run `npx tsc --noEmit` to check TypeScript
- Run `npx vitest run` to ensure tests pass

**Visual validation** — test at ALL these breakpoints:
- **Mobile** (375px): Layout stacks vertically, typography scales down
- **Intermediate** (600px, 900px): Check for layout breaks
- **Tablet** (768px): Smooth transition from mobile
- **Desktop** (1440px): Matches Figma pixel-perfect

**Design validation**:
- Compare rendered output against the screenshot from Phase 1
- Verify only semantic tokens are used (no raw colors in DS components)
- Verify accessibility: semantic HTML, focus indicators, aria attributes

### Step 2.11 — Keep the Receipts
**Do NOT delete the `temp-outputs/` folder after implementation.** When something doesn't match the design weeks later, those raw extraction files are debugging gold.

---

## Pro Tips

1. **Don't skip the review checkpoint** — reviewing extracted tokens for 2 minutes saves hours of debugging.
2. **Start small** — generate atomic components first (Button, Badge, Input), then compose into larger components.
3. **Test intermediate breakpoints** — layout breaks hide at 600px and 900px, not just at 375px and 1440px.
4. **Parallel generation** — when building a page with multiple sections, generate each section component in parallel (different folders, different names).
5. **Cross-validate** — if one tool reports a different color or measurement, trust the majority across all 5 sources.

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
