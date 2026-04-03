# Lessons Learned — Token Extraction

This file is updated iteratively as issues are found and resolved.
Check this before starting a token sync to avoid repeating mistakes.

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

### Spacing tokens must be extracted alongside colors and typography
**Date:** 2026-04-03
**Problem:** Token extraction workflow only covered colors and typography. Spacing values (padding, gaps, margins) were left as hardcoded arbitrary pixel values (`gap-[32px]`, `px-[100px]`) throughout all components and pages, making them non-responsive and inconsistent.
**Root Cause:** The extraction procedure had no step for identifying and tokenizing recurring spacing values from Figma designs. Spacing was treated as a "just use the Figma pixel value" afterthought.
**Solution:**
- Added Step 4b to the extraction procedure for spacing tokens
- Recurring spacing values are mapped to the Tailwind scale where possible (32px → `gap-8`)
- Non-standard recurring values (e.g., 100px container padding) are added as CSS custom properties in `@theme inline`
- Container-level spacing uses responsive breakpoints: `px-4 md:px-8 lg:px-12 xl:px-[100px]`
**Prevention:**
- **RULE**: Every token extraction MUST include spacing analysis — identify recurring padding, gap, and margin values.
- **RULE**: Map to Tailwind scale first (`gap-8` for 32px). Only use arbitrary `[Npx]` for non-standard values.
- **RULE**: Add custom spacing tokens to `globals.css` for non-standard values that repeat across the design.
- **RULE**: Update `src/tokens/spacing.ts` alongside CSS custom properties for consistency.
