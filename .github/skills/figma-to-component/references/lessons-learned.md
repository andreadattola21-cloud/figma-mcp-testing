# Lessons Learned — Figma to Component

This file is updated iteratively as issues are found and resolved.
Check this before starting a new component to avoid repeating mistakes.

## Template

```
### [Issue Title]
**Date:** YYYY-MM-DD
**Problem:** What went wrong
**Root Cause:** Why it happened
**Solution:** How it was fixed
**Prevention:** Rule to avoid recurrence
```

---

<!-- Add new lessons below this line, newest first -->

### ALWAYS do impact analysis before modifying shared DS components
**Date:** 2026-04-03
**Problem:** When replacing the inline HomePage ProductCard with the DS composite, the hover overlay (Add to cart, Share, Compare, Like) was lost. The DS composite didn't have it because it was built for the Shop page where the overlay was not yet needed.
**Root Cause:** The DS composite was modified (swapped into home page) without checking whether the old inline component had behaviors/features the composite lacked. No impact analysis was performed.
**Solution:** Added the hover overlay directly to the DS `ProductCard` composite. Before doing so, performed a full impact analysis:
1. Listed ALL consumers (Home page, Shop page, Storybook, Tests, public API)
2. Verified Figma shows the overlay on BOTH pages → both consumers want it
3. Checked tests: overlay buttons need `aria-label` → added with product name context
4. Ran tests: all 11 pass including axe a11y check
5. Verified HMR updated both pages without errors
**Prevention:**
- **RULE**: Before modifying ANY shared DS component, ALWAYS perform impact analysis:
  1. `grep` all imports/usages across the codebase
  2. For each consumer: will this change break, alter, or improve their behavior?
  3. Check tests: will new DOM elements break existing queries or a11y checks?
  4. Run tests AFTER the change to confirm
- **RULE**: When replacing an inline component with a DS composite, FIRST compare feature parity. List what the inline version has that the composite lacks, and add those features to the composite BEFORE the swap.
- **RULE**: New interactive elements (buttons, links) MUST have `aria-label` with contextual info (e.g., product name) to pass a11y checks.

### Carousel items must NEVER have transition on height/aspect-ratio
**Date:** 2026-04-03
**Problem:** Carousel items used `transition-all duration-500` which animated the aspect-ratio change when the active item changed. This caused the background/container to visibly deform — items would shrink and grow during transition, creating a jarring visual effect.
**Root Cause:** `transition-all` applies CSS transitions to ALL properties, including `aspect-ratio`, `height`, `width`. When the active carousel item changes from `aspect-[404/582]` to `aspect-[372/486]` (and vice versa), the height animates over 500ms — making the entire section wobble.
**Solution:** Removed `transition-all duration-500` from individual carousel items. Only the parent flex container has `transition-transform` for the smooth slide movement. The aspect-ratio change is now instant (no transition).
**Prevention:**
- **RULE**: NEVER use `transition-all` on carousel items with variable heights. Only `transition-transform` on the sliding container.
- **RULE**: If items change between two aspect-ratios (active vs inactive), the change must be **instant**, not animated.
- **RULE**: Always test carousel slide transitions visually — check that container height doesn't jump or wobble.

### Masonry/overlapping image galleries need absolute positioning, not CSS grid
**Date:** 2026-04-03
**Problem:** The Share section (#FuniroFurniture gallery) used a CSS grid layout which distributed images in equal-sized cells. In Figma, the images overlap with custom positions and sizes — grid layout cannot reproduce this.
**Root Cause:** CSS Grid arranges children in a non-overlapping grid. The Figma design uses intentional overlaps (images partially off-screen, varying sizes, staggered rows). A regular grid forces all items into uniform cells.
**Solution:** Used a relative-positioned container with `paddingBottom` for aspect-ratio, then absolutely positioned each image using percentage-based `left`, `top`, `width`, `height` derived from Figma coordinates (divided by container 1440×720). Hidden on mobile with a simple 2-col grid fallback.
**Prevention:**
- **RULE**: If Figma shows overlapping images at specific positions, use absolute positioning with percentage values — NOT CSS grid.
- **RULE**: Convert Figma pixel positions to percentages: `left% = figmaLeft / containerWidth * 100`, etc.
- **RULE**: Provide a simplified mobile fallback (2-col grid) hidden on desktop, since absolute positioning doesn't scale well on small screens.
- **RULE**: Use `paddingBottom: "N%"` on the container to maintain the Figma aspect ratio responsively.

### Carousel must use flat image list — never pair images in Fragments
**Date:** 2026-04-03
**Problem:** The Inspirations carousel grouped images in pairs (main + secondary per Fragment). Clicking "next" skipped 2 images instead of 1, and the main/secondary size difference was not visible because both images in each pair had similar widths (46% + 42%).
**Root Cause:** Misinterpreted the Figma layout. In Figma, the carousel shows ONE main image (taller, with overlay) + ONE secondary (shorter, no overlay) + a peek of the next. Each "next" click should bring the secondary into the main position. The paired Fragment approach made the step jump past BOTH images.
**Solution:**
- Flatten all images into a single array (not paired)
- Each image is one carousel item with consistent width (`w-[46%]`)
- Current image gets `aspect-[404/582]` (taller, with overlay + CTA)
- Others get `aspect-[372/486]` (shorter, no overlay)
- Step = one item width + gap (computed from DOM via `querySelector("[data-carousel-item]").offsetWidth + 24`)
- Use `items-start` on flex container so images align to top, making the height difference visible
**Prevention:**
- **RULE**: Carousel items must be a flat list. Never pair images in Fragments — this doubles the step.
- **RULE**: Use `items-start` for carousels with variable-height items.
- **RULE**: Compute step dynamically from actual DOM element width + gap, never from viewport percentage.
- **RULE**: In Figma, if main image is taller than secondary, differentiate by aspect-ratio on the SAME width container.

### Page ProductCard must use DS composite — never inline duplicates
**Date:** 2026-04-03
**Problem:** The Home page had an inline ProductCard with fixed `w-[285px]` / `h-[446px]` and absolute positioning for layout. This duplicated the existing `@/composites/product-card` and violated the "no fixed card widths" rule.
**Root Cause:** Original implementation predated the DS ProductCard composite. When the composite was created for the Shop page, the Home page was not refactored to use it.
**Solution:** Removed inline ProductCard component/interface. Imported and used `ProductCard` from `@/composites/product-card` with the correct props format (`imageSrc`/`imageAlt`/`badge.text`/`badge.variant` instead of `image`/`badge.type`/`badge.value`). Used `size={null}` to allow `w-full` grid fill.
**Prevention:**
- **RULE**: Always check if a DS composite already exists before creating inline components.
- **RULE**: When a new DS component is created, refactor ALL pages that have inline duplicates.

### Figma 1440px is the desktop reference — build responsive from it
**Date:** 2026-04-03
**Problem:** All pages were built for a fixed 1440px viewport: `px-[100px]` padding, `grid-cols-4` hardcoded, `h-[1084px]` fixed section heights, `w-[285px]` card widths. On any viewport ≠ 1440px, layouts overflow or break.
**Root Cause:** Figma designs target a fixed canvas (1440px). This was treated as the only viewport instead of the desktop reference. No breakpoints, no responsive padding, no flexible grids.
**Solution:**
- Treat Figma 1440px as the `xl`/`2xl` breakpoint reference
- Design mobile-first: base classes = mobile, add `md:`, `lg:`, `xl:` for larger screens
- Use responsive padding: `px-4 md:px-8 lg:px-12 xl:px-[100px]` not just `px-[100px]`
- Use responsive grids: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4` not just `grid-cols-4`
- Cards use `w-full` (fill grid cell), not `w-[285px]`
- Section heights are content-driven (`py-12 lg:py-16`), not fixed (`h-[1084px]`)
- Prefer Tailwind spacing scale (`gap-8`) over arbitrary values (`gap-[32px]`)
- Use layout primitives (Container, Grid) to encapsulate responsive patterns
**Prevention:**
- **RULE**: Figma canvas width = desktop reference, NOT CSS fixed width. Always add breakpoints.
- **RULE**: Page sections MUST use auto height driven by content. Fixed height ONLY for atomic components (Header, Banner, FilterBar).
- **RULE**: `min-h-*` is acceptable for minimum visual presence — `min-h-[400px]` not `h-[400px]`.
- **RULE**: Cards/items in grids MUST use `w-full`. NEVER fixed `w-[Npx]`.
- **RULE**: Container-level padding MUST be responsive with breakpoints.
- **RULE**: Prefer Tailwind spacing scale for values that align to the 4px/8px scale.

### DS components must use w-full, never hardcode w-[1440px]
**Date:** 2026-04-02
**Problem:** All DS components (Header, Footer, PageBanner, FeaturesBar, FilterBar) used `w-[1440px]`, making them non-responsive. On screens wider or narrower than 1440px, the layout broke.
**Root Cause:** Directly translated Figma frame dimensions (1440px canvas) to fixed CSS widths. Figma frames represent the *design reference*, not the CSS implementation. Using fixed pixel widths prevents components from adapting to different viewport sizes.
**Solution:** 
- DS components: `w-[1440px]` → `w-full` (fill parent)
- Page containers: `w-[1440px]` → `w-full max-w-[1440px] mx-auto` (responsive with cap)
- Converted absolute positioning to flexbox in Header, Footer, FilterBar
- Kept fixed px for padding/gaps/heights (acceptable for proportional scaling)
**Prevention:**
- **RULE**: DS components MUST use `w-full` — they fill their parent. Never hardcode Figma frame width.
- **RULE**: Convert absolute pixel positioning to flexbox for horizontal layout (logo/nav/actions pattern).
- **RULE**: Page wrappers use `w-full max-w-[1440px] mx-auto` to cap and center. Prefer the `<Container>` layout primitive.
- Fixed heights (e.g., `h-[100px]` for header) are acceptable for atomic components only.
- Container-level padding MUST use responsive breakpoints: `px-4 md:px-8 lg:px-12 xl:px-[100px]` — not just `px-[100px]`.

### Price text wrapping on product cards — use whitespace-nowrap
**Date:** 2026-04-02
**Problem:** "Rp 7.000.000" and "Rp 14.000.000" wrapped to two lines in the product card instead of staying on one line as in the Figma design.
**Root Cause:** The card content area (285px - 32px padding = 253px) was too narrow for the combined price text at 20px/16px font sizes with 16px gap. Browser font metrics differ from Figma, causing text to wrap.
**Solution:** Added `whitespace-nowrap` to the price flex container to prevent text wrapping.
**Prevention:**
- **RULE**: Always add `whitespace-nowrap` to price/currency containers where multiple values must stay on one line.
- When text is designed to fit on one line in Figma, enforce it in CSS — don't rely on font metrics matching.

### Storybook stories are not useful for single-appearance components
**Date:** 2026-04-02
**Problem:** Created Storybook stories for Header and Footer — components with a single fixed appearance and no meaningful variants. These stories added noise without showcasing anything useful.
**Root Cause:** Applied stories mechanically to all components without evaluating whether a story adds value.
**Solution:** Removed Header and Footer stories. Kept stories only for components with visual variants, interactive states, or data-driven props.
**Prevention:**
- **RULE**: Create Storybook stories only when the component has:
  - Visual **variants** (size, color, state) worth showcasing
  - **Interactive states** (disabled, loading, error)
  - **Data-driven props** that produce different visual outputs
  - **Edge cases** (long text, empty state, overflow)
- Do NOT create stories for:
  - Components with a single fixed appearance and no variants
  - Components with no props (or only className/children)
  - Page-level layouts that are just composition of other components

### NEVER remove or replace existing working code — only ADD
**Date:** 2025-07-01
**Problem:** When creating the Shop page, `main.tsx` was changed to render only `ShopPage`, completely removing the existing `HomePage`. The user lost access to a working page without being asked.
**Root Cause:** Treated the new page as a replacement instead of an addition. No routing or coexistence strategy was considered before modifying the entry point.
**Solution:** Restored both pages in `main.tsx` using hash-based routing (`#/` → HomePage, `#/shop` → ShopPage). Both pages now coexist.
**Prevention:**
- **RULE**: NEVER remove, replace, or comment out existing working code. Only ADD new code alongside it.
- When adding new pages, implement routing (hash-based or react-router) to support multiple views.
- If a destructive change seems necessary, ASK the user first before proceeding.

### Always extract reusable DS components when building pages from Figma
**Date:** 2025-07-01
**Problem:** The Shop page was built as a monolithic component with Header, Footer, FilterBar, Breadcrumbs, Pagination, and FeaturesBar all inline. This duplicated code already present in the HomePage (Header, Footer) and missed the opportunity to create reusable DS components.
**Root Cause:** Focused on pixel-perfect page recreation without analyzing which parts were reusable across pages. Jumped straight to page-level implementation instead of first identifying shared components.
**Solution:** Extracted 7 reusable DS components: Header (layout), Footer (layout), Breadcrumb (primitive), Pagination (primitive), PageBanner (composite), FeaturesBar (composite), FilterBar (composite). Refactored both HomePage and ShopPage to use shared Header/Footer.
**Prevention:**
- **RULE**: Before building any page, analyze the design for shared/reusable elements across the project.
- Extract shared elements as DS components FIRST, then compose the page from them.
- Check if the same UI pattern (header, footer, banner, etc.) already exists in another page before duplicating it.

### Images with alt="" get role="presentation", not role="img"
**Date:** 2025-07-01
**Problem:** Unit tests using `screen.getAllByRole("img", { hidden: true })` failed for decorative images that have `alt=""`.
**Root Cause:** Per WAI-ARIA spec, `<img alt="">` is treated as a decorative/presentational image and assigned `role="presentation"` (or `role="none"`), not `role="img"`. The `{ hidden: true }` option doesn't override this.
**Solution:** Use `screen.getAllByRole("presentation")` to query decorative images in tests.
**Prevention:**
- When testing images with `alt=""`, query by `role="presentation"` not `role="img"`.
- When testing images with descriptive alt text, `role="img"` works as expected.

### Footer nav elements need unique aria-labels for a11y
**Date:** 2025-07-01
**Problem:** axe reported `landmark-unique` violation — two `<nav>` elements without distinguishing labels.
**Root Cause:** The Footer had two `<nav>` elements (Links and Help sections) without `aria-label`, making them indistinguishable to screen readers.
**Solution:** Added `aria-label="Links"` and `aria-label="Help"` to the respective nav elements.
**Prevention:**
- **RULE**: When a component has multiple `<nav>` elements, each MUST have a unique `aria-label`.
- Run axe a11y checks early to catch landmark violations.

### Use flexbox centering inside small overlay boxes — NEVER absolute pixel positioning for text
**Date:** 2026-04-02
**Problem:** The "Inner Peace" text inside a 130×217px translucent overlay was positioned at the bottom edge of the box instead of being vertically centered, despite the Figma coordinates being correct (`top-[32px]` for row 1, `top-[64px]` for row 2 inside a 130px box).
**Root Cause:** Absolute positioning of text inside small containers is **fragile**. Font rendering varies across browsers and operating systems (ascender/descender metrics, subpixel rendering, line-height computation). When text is positioned with `absolute top-[64px]` inside a 130px box, even small rendering differences (1-2px) make it LOOK like the text is at the bottom edge. The Figma pixel coordinates are technically correct, but they don't translate reliably to CSS absolute positioning for content Inside containers.
**Solution:** Replace absolute positioning inside the overlay with **flexbox centering**:
```tsx
// WRONG — fragile, breaks with font rendering differences
<div className="absolute h-[130px] w-[217px] ...">
  <div className="absolute left-[32px] top-[32px]">...</div>
  <h3 className="absolute left-[32px] top-[64px]">Inner Peace</h3>
</div>

// CORRECT — self-adjusting, browser-invariant centering
<div className="flex h-[130px] w-[217px] flex-col justify-center gap-[8px] pl-[32px] ...">
  <div className="flex items-center gap-[8px]">...</div>
  <h3>Inner Peace</h3>
</div>
```
**Prevention:**
- **RULE**: For content INSIDE overlay boxes, cards, or small containers: ALWAYS use **flexbox layout** (`flex flex-col justify-center`) instead of absolute positioning with pixel values.
- Absolute positioning is appropriate for placing the BOX itself ON a parent (e.g., image overlay at `bottom-[24px] left-[24px]`), but the content INSIDE must use flow/flex layout.
- If Figma gives you exact pixel positions for text inside a small box, convert them to padding/gap values for a flex layout, do NOT use `absolute top-[Npx]`.

### Figma is static — always implement interactive behavior for UI patterns
**Date:** 2026-04-02
**Problem:** The carousel section was implemented as 100% static HTML — dot indicators, next arrow, and image positions were all non-functional decorations. Clicking dots or the next arrow did nothing.
**Root Cause:** The skill procedure only covers **visual extraction** from Figma (screenshots, design context, pixel positions, colors). Figma is a **static design tool** — it shows what a carousel looks like at rest, not how it behaves. There was NO step in the skill for detecting interactive UI patterns and implementing their behavior. The result was a pixel-perfect but completely static carousel.
**Solution:** Added React state (`useState`) for current slide index, click handlers on dots and next arrow, and CSS `transition-transform` for smooth sliding. The carousel track uses a horizontal flex layout with `translateX()` to slide between image groups.
**Prevention:**
- **RULE**: After completing visual implementation, ALWAYS perform an **interaction audit**: scan every section for interactive UI patterns (carousel, tabs, accordion, dropdown, modal, form validation, infinite scroll, etc.).
- For each detected pattern, implement the corresponding JavaScript behavior:
  - **Carousel**: `useState` for current index, `translateX` or `scrollLeft` for sliding, dot/arrow click handlers, optional auto-play timer.
  - **Tabs**: `useState` for active tab, conditional rendering or visibility toggle.
  - **Accordion**: `useState` for open items, animated height transitions.
  - **Dropdown/Select**: `useState` for open/closed, click-outside to close.
- The Figma design shows the VISUAL design; the INTERACTION design must be inferred from the UI pattern type.
- Add this as a mandatory step in the skill procedure, AFTER visual implementation and BEFORE verification.

### Carousel dots need flex layout to support dynamic active state
**Date:** 2026-04-02
**Problem:** The carousel dot indicators were built with absolute pixel positioning (`left-[0px]`, `left-[47px]`, `left-[78px]`, `left-[109px]`) from the Figma coordinates. This works for the static Figma mockup where dot 1 is always active, but breaks when the active dot changes position (active dot is 27×27 vs inactive 11×11).
**Root Cause:** Figma coordinates for the indicator assume a fixed active state. When the active dot shifts to a different position, the absolute pixel positions no longer produce correct spacing because the active dot (27px) is larger than inactive dots (11px).
**Solution:** Use **flex layout with gap** instead of absolute positioning:
```tsx
// WRONG — static positions that break when active dot changes
<button className="absolute left-0 top-0 size-[27px] ..." />
<button className="absolute left-[47px] top-[8px] size-[11px] ..." />

// CORRECT — flex layout adapts to any active dot
<div className="flex h-[27px] items-center gap-[20px]">
  {/* Active: 27×27 ring. Inactive: 11×11 solid. Gap math: 27+20+11+20+11+20+11 = 120px ✓ */}
</div>
```
**Prevention:**
- **RULE**: When implementing indicators, tabs, or any element where the active/selected item changes visual size, use **flex with gap** instead of absolute positioning.
- Compute the gap from Figma: `gap = next_position - current_position - current_width`. Example: 47 - 0 - 27 = 20px gap.
- This ensures the layout remains correct regardless of which item is active.

### Always remove duplicate/orphan DOM elements after editing
**Date:** 2026-04-02
**Problem:** The Inspirations section had a duplicate `<button>` for "Slide 4" and a stray `</div>` tag outside the indicator container. This caused JSX compilation errors (`JSX expressions must have one parent element`) and broke the entire section.
**Root Cause:** During a previous edit, an element was duplicated and an orphan closing tag was left behind. This was not caught because the error cascade made it hard to identify the root cause.
**Solution:** Removed the duplicate button and stray `</div>`.
**Prevention:**
- After ANY edit to JSX, immediately run the TypeScript compiler (check for errors) before moving to the next task.
- When seeing cascading JSX errors (`JSX expressions must have one parent element`, `Expected corresponding closing tag`), the root cause is almost always a mismatched or duplicated tag. Search for duplicate elements first.

### Never approximate positioning — always compute from Figma coordinates
**Date:** 2026-04-02
**Problem:** In the Inspirations section, the "Inner Peace" content overlay was at `bottom-[58px]` instead of `bottom-[24px]`, and the arrow button was at `bottom-[10px] left-[265px]` instead of `bottom-[24px] left-[241px]`. Visually close, but wrong.
**Root Cause:** Instead of computing exact offsets from Figma coordinates, I placed elements by "eyeballing" or approximating. The formula was simple: `bottom = image_height - (element_page_y - section_y - image_offset_y) - element_height`, but I skipped it and guessed approximate values.
**Solution:** Always apply the coordinate math:
- `relative_top = element_page_y - section_page_y`
- `image_relative_top = relative_top - image_top_in_section`
- `bottom_from_image = image_height - image_relative_top - element_height`
- `left_from_image = element_page_x - image_page_x`
**Prevention:** NEVER write a position value without showing the math in a comment. If you can't show the derivation, the value is a guess.

### Always set explicit widths on form inputs from Figma
**Date:** 2026-04-02
**Problem:** The footer's email input had no explicit width, causing browser default sizing and misalignment with the SUBSCRIBE button.
**Root Cause:** HTML `<input>` elements have a browser-default width (~150-200px depending on browser) that doesn't match the Figma design. I set the container's `left` and `top` correctly, but forgot the input itself needs a fixed width.
**Solution:** Compute input width from Figma: underline spans from x=947 to x=1147, so `w-[200px]`.
**Prevention:** Always extract and apply explicit width to form elements (`<input>`, `<textarea>`, `<select>`). Browser defaults NEVER match Figma.

### Figma hover/interaction states appear on ONE instance — check all instances
**Date:** 2026-04-02
**Problem:** The Product cards had no hover overlay (dark overlay + "Add to cart" + Share/Compare/Like). The Figma design clearly showed it, but it was missed.
**Root Cause:** The hover state ("Pop Up" layer) only appears on the Leviosa card (node 117:449) — just 1 out of 8 product cards. When scanning the `get_design_context` output, it's easy to miss a state that appears on only one instance while the other 7 look "normal".
**Solution:** Added `group`/`group-hover` based overlay to ProductCard with the exact Figma design: `bg-[#3A3A3A]/[0.72]` overlay, centered "Add to cart" button (w=202, h=48), and Share/Compare/Like action row.
**Prevention:**
- When `get_design_context` returns multiple instances of a component, **scan ALL instances** for different states (hover, active, selected, etc.).
- Look for layers named "Pop Up", "Overlay", "Hover", "Active" in the metadata.
- If a component is interactive (cards, buttons, links), **always ask**: "Does Figma show a hover/active state?"

### Figma MCP positions are page-absolute, not section-relative
**Date:** 2026-04-02
**Problem:** Layout sizes, positions, and alignments were all wrong in the generated page. Images were misplaced, sections had wrong heights, and gallery layouts were broken (e.g., the Share section masonry grid was completely off).
**Root Cause:** The Figma MCP `get_design_context` returns coordinates in the **full page coordinate system** (e.g., `top-[3500px]` means 3500px from the page top). When converting to per-section components, I "approximated" positions using flexbox and eyeballed values instead of calculating exact offsets relative to each section's own origin.
**Solution:** For each section:
1. Note the section's page-y origin from the metadata (e.g., Share section starts at y=3500).
2. For every child element, compute `relative_y = child_page_y - section_page_y`.
3. Use `position: absolute` with exact pixel values (`left`, `top`, `width`, `height`) derived from the Figma coordinates.
4. For sections that overflow the viewport (e.g., Share gallery extends left of x=0 and right of x=1440), use `overflow-hidden` on the container and allow negative `left` values.
5. Never approximate with flexbox `gap` or `padding` when the design uses precise absolute positioning.
**Prevention:**
- **ALWAYS** extract exact x, y, width, height from the Figma metadata/design context for every element.
- **ALWAYS** compute section-relative positions by subtracting the section's own page origin.
- **ALWAYS** use exact pixel values for `left`, `top`, `width`, `height` — never round or guess.
- **ALWAYS** use `position: absolute` for complex layouts like masonry grids, not flexbox approximations.
- **ALWAYS** annotate the computed positions in code comments showing the math (e.g., `// Figma: page_y=3559, section_y=3500 → top=59`).
- **NEVER** use flexbox with guessed gaps as a shortcut for pixel-perfect layouts.
- **NOTE**: Section heights from Figma are reference dimensions. For content sections (product grids, feature lists), use auto height with padding (`py-12 lg:py-16`) rather than fixed `h-[Npx]`. Fixed heights are acceptable only for atomic components (Header, Banner, FilterBar).
- For font sizes, weights, colors: use the **exact** values from `get_design_context` output (e.g., `text-[32px]` not `text-3xl`).

### Hex colors vs semantic tokens — depends on component layer
**Date:** 2026-04-02 (updated 2026-04-03)
**Problem:** Used Tailwind semantic classes like `text-gray-1`, `bg-secondary` which may not perfectly match the Figma hex values, or worse, may not exist in the theme.
**Root Cause:** Auto-mapped Figma colors to approximate semantic tokens instead of using the exact hex codes from the design context.
**Solution:** Use the right approach for the right layer:
- **DS components** (primitives, composites, layouts): ALWAYS use semantic tokens (`bg-primary`, `text-foreground`, `text-muted-foreground`). If a Figma hex value doesn't have a matching token, **create the token first** then use it.
- **Page-level compositions**: Exact hex values from Figma (`text-[#3A3A3A]`) are acceptable for one-off colors not worth tokenizing. But if a hex value matches an existing token, use the token.
**Prevention:**
- **RULE**: Before using an exact hex value, check if `globals.css` already has a matching semantic token.
- **RULE**: DS components MUST use semantic tokens — this enables theming and consistency.
- **RULE**: Page compositions MAY use exact hex for one-off Figma colors, but recurring values should be tokenized.

### Community files not accessible via MCP
**Date:** 2026-04-02
**Problem:** `get_screenshot` and `get_metadata` returned "This figma file could not be accessed" on a Figma Community file.
**Root Cause:** The user is authenticated with a Snam Enterprise account (View seat). Community files don't belong to the user's organization, so MCP cannot access them. Additionally, View seat limits MCP to 6 calls/month.
**Solution:** Duplicate the Community file into personal Drafts (within the organization workspace), then use the new file link. For full MCP access, upgrade to Full/Dev seat.
**Prevention:** Always verify file ownership before starting. Run `whoami` first to check seat type. Community files must be duplicated to Drafts.
