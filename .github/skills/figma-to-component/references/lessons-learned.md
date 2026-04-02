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
- **RULE**: Page wrappers use `w-full max-w-[1440px] mx-auto` to cap and center.
- Fixed heights (e.g., `h-[100px]` for header) are acceptable — they don't need to scale with viewport width.
- Fixed horizontal padding (e.g., `px-[100px]`) is acceptable inside a flex layout.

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
- **ALWAYS** set exact section heights matching the Figma frame dimensions.
- For font sizes, weights, colors: use the **exact** values from `get_design_context` output (e.g., `text-[32px]` not `text-3xl`).

### Do not use semantic token classes when Figma specifies exact hex colors
**Date:** 2026-04-02
**Problem:** Used Tailwind semantic classes like `text-gray-1`, `bg-secondary` which may not perfectly match the Figma hex values, or worse, may not exist in the theme.
**Root Cause:** Auto-mapped Figma colors to approximate semantic tokens instead of using the exact hex codes from the design context.
**Solution:** For pixel-perfect pages, use exact hex colors from Figma: `text-[#3A3A3A]` not `text-gray-1`, `bg-[#F4F5F7]` not `bg-secondary`. Semantic tokens are appropriate for reusable design system components, but for page-level layout fidelity, exact values prevent drift.
**Prevention:** When building pages (not reusable components), prefer exact hex values from the Figma design context. Reserve semantic tokens for primitives/composites that need theme-ability.

### Community files not accessible via MCP
**Date:** 2026-04-02
**Problem:** `get_screenshot` and `get_metadata` returned "This figma file could not be accessed" on a Figma Community file.
**Root Cause:** The user is authenticated with a Snam Enterprise account (View seat). Community files don't belong to the user's organization, so MCP cannot access them. Additionally, View seat limits MCP to 6 calls/month.
**Solution:** Duplicate the Community file into personal Drafts (within the organization workspace), then use the new file link. For full MCP access, upgrade to Full/Dev seat.
**Prevention:** Always verify file ownership before starting. Run `whoami` first to check seat type. Community files must be duplicated to Drafts.
