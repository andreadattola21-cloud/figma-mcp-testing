---
applyTo: 'src/**/*.ts'
description: 'Styling and composition rules for Lit Web Components. Enforces semantic CSS custom properties, BEM naming, and Light DOM patterns.'
---

# Component Styling Rules (Web Components + CSS Custom Properties)

## Correct vs Incorrect Patterns

### CSS Custom Properties (Tokens)
```css
/* CORRECT — semantic design tokens */
.ds-button {
  background-color: var(--ds-color-primary);
  color: var(--ds-color-primary-foreground);
}

/* WRONG — raw color values */
.ds-button {
  background-color: #0ea5e9;
  color: white;
}
```

### BEM Naming Convention
```css
/* CORRECT — ds- prefix + BEM */
.ds-button { }
.ds-button--primary { }
.ds-button--lg { }
.ds-button__icon { }

/* WRONG — no prefix, no structure */
.button { }
.btn-primary { }
.large-button { }
```

### Spacing with Tokens
```css
/* CORRECT — spacing tokens */
.ds-card {
  padding: var(--ds-space-4);
  gap: var(--ds-space-6);
}

/* WRONG — hardcoded values */
.ds-card {
  padding: 16px;
  gap: 24px;
}
```

### Responsive Design
```css
/* CORRECT — mobile-first media queries */
.ds-header__nav {
  display: none;
}
@media (min-width: 1024px) {
  .ds-header__nav {
    display: flex;
    gap: var(--ds-space-8);
  }
}

/* WRONG — desktop-first, hiding on mobile */
.ds-header__nav {
  display: flex;
}
@media (max-width: 1023px) {
  .ds-header__nav {
    display: none;
  }
}
```

### Lit Component Class Mapping
```ts
// CORRECT — classMap directive
import { classMap } from "lit/directives/class-map.js";
const classes = {
  "ds-button": true,
  "ds-button--primary": this.variant === "primary",
  "ds-button--lg": this.size === "lg",
};
return html`<button class=${classMap(classes)}><slot></slot></button>`;

// WRONG — string interpolation
return html`<button class="ds-button ds-button--${this.variant}"><slot></slot></button>`;
```

### Light DOM Pattern
```ts
// CORRECT — opt out of Shadow DOM for global CSS access
protected override createRenderRoot() {
  return this;
}

// WRONG — using Shadow DOM with global CSS tokens (tokens won't work)
// (default LitElement behavior uses Shadow DOM)
```

### Component Width
```css
/* CORRECT — DS component fills parent */
.ds-header {
  width: 100%;
  display: flex;
  align-items: center;
}

/* WRONG — hardcoded Figma frame width */
.ds-header {
  width: 1440px;
}
```

### Section Heights
```css
/* CORRECT — atomic component with fixed height */
.ds-header { height: 100px; }
.ds-page-banner { height: 316px; }

/* CORRECT — content section with auto height */
.ds-section {
  width: 100%;
  padding-block: var(--ds-space-12);
}

/* WRONG — fixed height on content sections */
.ds-section { height: 1084px; }
```

### Focus Indicators
```css
/* CORRECT — visible focus ring */
.ds-button:focus-visible {
  outline: 2px solid var(--ds-color-ring);
  outline-offset: 2px;
}

/* WRONG — removing focus styles */
.ds-button:focus { outline: none; }
```

### Responsive Grid (via CSS Custom Properties)
```html
<!-- CORRECT — responsive grid using ds-grid component -->
<ds-grid cols="1" md="2" lg="4" gap="var(--ds-space-6)">
  <ds-card></ds-card>
  <ds-card></ds-card>
</ds-grid>

<!-- WRONG — hardcoded columns -->
<div style="display:grid; grid-template-columns:repeat(4, 1fr);">
```

### Image Aspect Ratios
```css
/* CORRECT — semantic or proportional ratio */
.ds-card__image {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
}

/* WRONG — pixel-based ratio */
.ds-card__image {
  width: 100%;
  aspect-ratio: 285 / 301;
}
```

### Section Spacing (Page Composition)
```css
/* CORRECT — gap on parent or padding on sections */
.ds-page {
  display: flex;
  flex-direction: column;
  gap: var(--ds-space-16);
}

/* WRONG — empty spacer elements */
/* <div style="height:56px"></div> */
```
