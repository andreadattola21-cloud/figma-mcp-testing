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

### Spacing Scale Preference
```tsx
// CORRECT — Tailwind scale for standard values
<div className="flex gap-8">   {/* 32px */}
<div className="px-6">         {/* 24px */}
<div className="py-12">        {/* 48px */}

// WRONG — arbitrary value when standard scale exists
<div className="flex gap-[32px]">
<div className="px-[24px]">
<div className="py-[48px]">

// OK — arbitrary for values NOT on the 4px/8px scale
<div className="gap-[75px]">   {/* no Tailwind equivalent */}
<div className="px-[100px]">   {/* only at xl: breakpoint */}
```

### Responsive Padding (Container-Level)
```tsx
// CORRECT — responsive padding that scales down
<section className="px-4 md:px-8 lg:px-12 xl:px-[100px]">

// WRONG — fixed desktop padding at all viewports
<section className="px-[100px]">
```

### Section Heights
```tsx
// CORRECT — atomic component with fixed height
<header className="flex h-[100px] w-full items-center">
<div className="h-[316px] w-full"> {/* PageBanner */}

// CORRECT — content section with auto height
<section className="w-full py-12 lg:py-16">
  <Grid cols={1} md={2} lg={4}>{/* auto-height grid */}</Grid>
</section>

// WRONG — fixed height on content sections (breaks with dynamic content)
<section className="h-[1084px] w-full">
<section className="h-[685px] w-full">
```

### Responsive Grid
```tsx
// CORRECT — responsive grid with breakpoints
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  <Card className="w-full" />

// WRONG — hardcoded columns, fixed-width children
<div className="grid grid-cols-4 gap-[32px]">
  <Card className="w-[285px]" />
```

### Display Type Consistency (CRITICAL)
```tsx
// CORRECT — same display type across breakpoints, only change direction/columns
<div className="flex flex-col lg:flex-row gap-6">        {/* flex stays flex */}
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">  {/* grid stays grid */}

// WRONG — changing display type between breakpoints (unless Figma explicitly shows it)
<div className="flex flex-col lg:grid lg:grid-cols-3">    {/* flex→grid = bad */}
<div className="grid grid-cols-1 md:flex md:flex-row">    {/* grid→flex = bad */}
```

### Mobile-First Responsive (CRITICAL)
```tsx
// CORRECT — mobile-first: base = mobile, add lg: for desktop
<div className="flex flex-col gap-4 lg:flex-row lg:gap-8">
<p className="text-sm lg:text-base">
<section className="px-4 md:px-8 lg:px-12 xl:px-[100px]">

// WRONG — desktop-first requires constant overrides
<div className="flex flex-row gap-8 sm:flex-col sm:gap-4">
<div className="grid grid-cols-3 md:flex md:flex-col">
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

### Responsive Typography
```tsx
// CORRECT — heading scales down on mobile
<h2 className="text-2xl md:text-3xl lg:text-[40px] font-bold">

// WRONG — fixed desktop font size at all viewports
<h2 className="text-[40px] font-bold">

// CORRECT — body text responsive
<p className="text-sm md:text-base">

// WRONG — fixed body text
<p className="text-[16px]">
```

### Image Aspect Ratios
```tsx
// CORRECT — semantic or proportional ratio
<img className="w-full aspect-[3/4] object-cover" />
<img className="w-full aspect-square object-cover" />

// WRONG — pixel-based ratio from Figma
<img className="w-full aspect-[285/301] object-cover" />
<img className="w-full aspect-[381/480] object-cover" />
```

### Section Spacing (Page Composition)
```tsx
// CORRECT — gap on parent flex or padding on sections
<main className="flex flex-col gap-14 lg:gap-16">
  <section className="py-12 lg:py-16">{/* content */}</section>
</main>

// WRONG — empty spacer divs
<div className="h-[56px]" aria-hidden="true" />
<div className="h-[69px]" aria-hidden="true" />
```
