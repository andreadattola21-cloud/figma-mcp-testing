# Figma Alignment Check

## When to use
Run this check **every time** you start the dev server to verify a page, or after making visual changes. This ensures the implementation stays aligned with the Figma design.

## Pre-Check: Verify Raw Extraction Data
Before visual comparison, confirm extraction data is available:
- [ ] `temp-outputs/` folder exists for this component with raw extraction files.
- [ ] If missing, re-run Phase 1 extraction from the `figma-to-component` skill.

## Checklist

### 1. Get Figma screenshot
- Call `get_screenshot` on the Figma page node to get the reference design.

### 2. Start dev server & open browser
- Start the dev server (`npm run dev`).
- Open the page in the browser to compare visually.

### 3. Structural alignment
For each page section, verify:
- [ ] **Section order** matches Figma top-to-bottom flow.
- [ ] **Section spacing** (gaps/padding between sections) matches Figma proportions.
- [ ] **Section backgrounds** match Figma colors.

### 4. Component patterns
- [ ] All visible components use **DS composites/primitives** — no inline duplicates.
- [ ] Components use `w-full` inside their grid/flex parent — no fixed `w-[Npx]` card widths.
- [ ] Product cards use `ProductCard` from `@/composites/product-card`, not inline versions.
- [ ] Layout uses `Container` and `Grid` primitives.

### 5. Display type consistency (CRITICAL — from article)
- [ ] Display types (`flex` or `grid`) are **consistent across breakpoints** unless Figma explicitly shows different types.
- [ ] If both mobile and desktop use `flex` → direction changes only (`flex-col lg:flex-row`), NOT `flex` → `grid`.
- [ ] If both use `grid` → column count changes only (`grid-cols-1 lg:grid-cols-3`).
- [ ] Cross-validate display types against `temp-outputs/design-context.tsx` if available.

### 6. Carousel / Slider check
- [ ] Carousel items are a **flat list** — NOT paired in Fragments.
- [ ] Step advances by **one image** per click, not two.
- [ ] Main (active) image is **taller** than secondary (next) image.
- [ ] Images align to **top** (`items-start`), making height difference visible.
- [ ] Step is computed **dynamically** from DOM element width + gap.
- [ ] Overlay / CTA appears **only** on the active (main) image.
- [ ] Dot indicators match the number of carousel items.
- [ ] **NO `transition-all` on individual items** — only `transition-transform` on the sliding container. Height/aspect-ratio changes must be instant.
- [ ] Container height does NOT wobble or deform when slides change.

### 6b. Masonry / Overlapping image galleries
- [ ] If Figma shows overlapping images at specific positions, use **absolute positioning** with percentage values — NOT CSS grid.
- [ ] Container uses `paddingBottom` percentage to maintain Figma aspect ratio.
- [ ] Image positions derived from Figma coordinates: `left% = figmaLeft / containerWidth * 100`.
- [ ] Provide a simplified **mobile fallback** (2-col grid) since absolute positioning doesn't scale.

### 7. Typography & sizing
- [ ] Headings use **responsive font sizes** (`text-2xl md:text-3xl lg:text-[40px]`).
- [ ] Body text scales appropriately on mobile.
- [ ] Font families match Figma (Poppins, Montserrat).

### 8. Multi-breakpoint responsive validation (CRITICAL — from article)
Test at ALL these viewports — **not just 375px and 1440px**:

| Viewport | What to check |
|---|---|
| **375px** (Mobile) | Layout stacks vertically, typography scaled, touch targets ≥44px |
| **600px** (Intermediate) | No layout breaks, smooth transition from mobile |
| **768px** (Tablet) | `md:` breakpoint kicks in correctly |
| **900px** (Intermediate) | No layout breaks between tablet and desktop |
| **1024px** (Small desktop) | `lg:` breakpoint kicks in |
| **1440px** (Desktop) | Pixel-perfect match with Figma design |

- [ ] No horizontal overflow on any viewport (320px–1440px+).
- [ ] **Layout breaks at intermediates** (600px, 900px, 1200px) — these are where hidden bugs live.
- [ ] Smooth transitions between all breakpoints — no sudden jumps.

### 9. Cross-validation against extraction data
If `temp-outputs/` exists:
- [ ] Colors in implementation match hex values from `variable-defs.json`.
- [ ] Gaps and padding match exact values from `design-context.tsx` (e.g., `gap-[30px]` not `gap-6`).
- [ ] Measurements match dimensions from `metadata.xml`.
- [ ] Visual result matches `screenshot-description.txt` description.

### 10. Code quality post-check
- [ ] Run `npx tsc --noEmit` — no TypeScript errors.
- [ ] Run `npx vitest run` — all tests pass.
- [ ] No console errors in browser at any breakpoint.
- [ ] Grids collapse correctly (4-col → 2-col → 1-col).
- [ ] Padding is responsive with breakpoints.
- [ ] Images use `w-full object-cover` with aspect ratio constraints.

### 8. Color tokens
- [ ] DS components use **semantic tokens** (`bg-primary`, `text-muted-foreground`).
- [ ] Page-level compositions may use hex values for one-off colors, but prefer tokens when they exist.
- [ ] No raw Tailwind color classes (`bg-blue-500`, `text-gray-600`).

### 9. Hover / Interaction states
- [ ] Product card hover overlay matches Figma (dark background, "Add to cart" button, share/compare/like actions).
- [ ] Carousel has working next button and dot navigation.
- [ ] Buttons have visible hover states.

## Quick command
```
1. get_screenshot(fileKey, nodeId)  — Figma reference
2. npm run dev                      — Start app
3. Open browser at localhost:5173   — Visual compare
4. Walk through checklist above     — Report findings
```
