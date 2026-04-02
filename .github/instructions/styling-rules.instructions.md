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
