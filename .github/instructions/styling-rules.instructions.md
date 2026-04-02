---
applyTo: 'src/**/*.tsx'
description: 'Styling and composition rules for design system components. Enforces semantic tokens, proper Tailwind patterns, and CVA usage.'
---

# Component Styling Rules

## Correct vs Incorrect Patterns

### Spacing
```tsx
// CORRECT
<div className="flex flex-col gap-4">

// WRONG — never use space-*
<div className="space-y-4">
```

### Equal Dimensions
```tsx
// CORRECT
<div className="size-10">

// WRONG
<div className="w-10 h-10">
```

### Colors
```tsx
// CORRECT — semantic tokens
<div className="bg-primary text-primary-foreground">

// WRONG — raw color values
<div className="bg-blue-500 text-white">
```

### Class Merging
```tsx
// CORRECT — cn() utility
<div className={cn(variants({ variant }), className)}>

// WRONG — template literals
<div className={`${baseClass} ${className}`}>
```

### Text Overflow
```tsx
// CORRECT — truncate shorthand
<p className="truncate">

// WRONG — manual composition
<p className="overflow-hidden text-ellipsis whitespace-nowrap">
```

### Focus Indicators
```tsx
// CORRECT — visible focus ring
<button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">

// WRONG — removing focus styles
<button className="outline-none focus:outline-none">
```

### Component Width (Responsive)
```tsx
// CORRECT — DS component fills parent
<header className="flex w-full items-center px-[54px]">

// WRONG — hardcoded Figma frame width
<header className="w-[1440px]">
```

### Horizontal Layout
```tsx
// CORRECT — flexbox with padding
<header className="flex w-full items-center justify-between px-[54px]">
  <a className="shrink-0">Logo</a>
  <nav className="mx-auto flex gap-[75px]">Links</nav>
  <div className="shrink-0 flex gap-[45px]">Actions</div>
</header>

// WRONG — absolute pixel positioning inside container
<header className="relative w-[1440px]">
  <div className="absolute left-[54px]">Logo</div>
  <nav className="absolute left-[505px]">Links</nav>
  <div className="absolute right-[100px]">Actions</div>
</header>
```

### Page Containers
```tsx
// CORRECT — responsive with cap
<main className="mx-auto w-full max-w-[1440px]">

// WRONG — fixed width
<main className="mx-auto w-[1440px]">
```

### Price / Currency Text
```tsx
// CORRECT — prevents wrapping
<div className="flex items-center gap-4 whitespace-nowrap">
  <span>{price}</span>
  <span className="line-through">{originalPrice}</span>
</div>

// WRONG — may wrap on narrow cards
<div className="flex items-center gap-4">
  <span>{price}</span>
  <span className="line-through">{originalPrice}</span>
</div>
```
