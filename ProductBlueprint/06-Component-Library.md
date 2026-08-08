# Book 06 — Component Library

## UVACAS Gifting Solution: Complete Reusable UI Component Specification

---

**Document Version:** 1.0.0
**Framework:** Next.js 15 + React 19 + TypeScript + Tailwind CSS v4 + Radix UI
**Last Updated:** 2026-07-05

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Installation & Setup](#2-installation--setup)
3. [Button](#3-button)
4. [Input](#4-input)
5. [Textarea](#5-textarea)
6. [Select](#6-select)
7. [Checkbox & Radio](#7-checkbox--radio)
8. [Toggle / Switch](#8-toggle--switch)
9. [Badge](#9-badge)
10. [Card](#10-card)
11. [Modal / Dialog](#11-modal--dialog)
12. [Drawer](#12-drawer)
13. [Tooltip](#13-tooltip)
14. [Toast / Notification](#14-toast--notification)
15. [Accordion](#15-accordion)
16. [Tabs](#16-tabs)
17. [Pagination](#17-pagination)
18. [Breadcrumb](#18-breadcrumb)
19. [Avatar](#19-avatar)
20. [Skeleton / Loading](#20-skeleton--loading)
21. [Progress Bar](#21-progress-bar)
22. [Stepper](#22-stepper)
23. [Table / Data Grid](#23-table--data-grid)
24. [Search](#24-search)
25. [File Upload](#25-file-upload)
26. [Rating / Stars](#26-rating--stars)
27. [Tag / Chip](#27-tag--chip)
28. [Timeline](#28-timeline)
29. [Empty State](#29-empty-state)
30. [Error State](#30-error-state)
31. [Section Header](#31-section-header)
32. [Stats / Metric Card](#32-stats--metric-card)
33. [Recipient Card](#33-recipient-card)
34. [Program Card](#34-program-card)

---

## 1. Architecture Overview

### 1.1 Component Hierarchy

```
components/
├── ui/                          # Primitive, generic reusable components
│   ├── Button/
│   │   ├── Button.tsx
│   │   ├── Button.test.tsx
│   │   └── index.ts
│   ├── Input/
│   ├── Modal/
│   └── ...
├── shared/                      # Domain-agnostic composed components
│   ├── EmptyState/
│   ├── SectionHeader/
│   └── ...
├── features/                    # Domain-specific composed components
│   ├── dashboard/
│   │   ├── StatsCard/
│   │   ├── ProgramCard/
│   │   └── RecipientCard/
│   └── gifting/
│       ├── RecipientCard/
│       └── ProgramCard/
└── layout/                      # Layout-level components
    ├── Header/
    ├── Sidebar/
    └── Footer/
```

### 1.2 Component Contract

Every UI component MUST:

1. **Accept `className`** — for consumer style overrides via `cn()` utility
2. **Forward refs** — via `React.forwardRef` for imperative access
3. **Spread remaining props** — onto the root HTML element for native attribute passthrough
4. **Support `data-testid`** — for test targeting
5. **Be server-component safe** — by default, no `use client` unless browser APIs required
6. **Export named** — no default exports; barrel `index.ts` for public API

### 1.3 Utility: `cn()`

```typescript
// lib/utils.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### 1.4 Design Tokens Reference

All components reference these Tailwind CSS v4 design tokens defined in `app.css`:

```css
--color-brand-50: #fdf8f0;
--color-brand-100: #f9edda;
--color-brand-200: #f2d8b0;
--color-brand-300: #e9bf80;
--color-brand-400: #dfa454;
--color-brand-500: #d4893a;
--color-brand-600: #b86e2c;
--color-brand-700: #9a5622;
--color-brand-800: #7d441c;
--color-brand-900: #663716;

--color-primary: var(--color-brand-500);
--color-primary-hover: var(--color-brand-600);
--color-primary-active: var(--color-brand-700);
--color-primary-light: var(--color-brand-100);

--color-surface: #ffffff;
--color-surface-secondary: #f8f9fa;
--color-surface-tertiary: #f1f3f5;

--color-text-primary: #1a1a2e;
--color-text-secondary: #495057;
--color-text-tertiary: #868e96;
--color-text-inverse: #ffffff;

--color-border: #dee2e6;
--color-border-light: #e9ecef;
--color-border-focus: var(--color-brand-500);

--color-success: #2b8a3e;
--color-success-bg: #ebfbee;
--color-warning: #e67700;
--color-warning-bg: #fff3e0;
--color-error: #c92a2a;
--color-error-bg: #ffe0e0;
--color-info: #1971c2;
--color-info-bg: #e7f5ff;

--radius-sm: 0.375rem;
--radius-md: 0.5rem;
--radius-lg: 0.75rem;
--radius-xl: 1rem;
--radius-full: 9999px;

--shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
--shadow-md: 0 4px 6px -1px rgba(0,0,0,0.1);
--shadow-lg: 0 10px 15px -3px rgba(0,0,0,0.1);
--shadow-xl: 0 20px 25px -5px rgba(0,0,0,0.1);
```

### 1.5 Root `app.css` Setup

```css
@import "tailwindcss";

@theme {
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-display: 'Playfair Display', Georgia, serif;

  --color-brand-50: #fdf8f0;
  --color-brand-100: #f9edda;
  --color-brand-200: #f2d8b0;
  --color-brand-300: #e9bf80;
  --color-brand-400: #dfa454;
  --color-brand-500: #d4893a;
  --color-brand-600: #b86e2c;
  --color-brand-700: #9a5622;
  --color-brand-800: #7d441c;
  --color-brand-900: #663716;

  --color-success: #2b8a3e;
  --color-success-bg: #ebfbee;
  --color-warning: #e67700;
  --color-warning-bg: #fff3e0;
  --color-error: #c92a2a;
  --color-error-bg: #ffe0e0;
  --color-info: #1971c2;
  --color-info-bg: #e7f5ff;
}
```

---

## 2. Installation & Setup

### 2.1 Dependencies

```json
{
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@radix-ui/react-accordion": "^1.2.0",
    "@radix-ui/react-checkbox": "^1.1.0",
    "@radix-ui/react-dialog": "^1.1.0",
    "@radix-ui/react-dropdown-menu": "^2.1.0",
    "@radix-ui/react-label": "^2.1.0",
    "@radix-ui/react-popover": "^1.1.0",
    "@radix-ui/react-progress": "^1.1.0",
    "@radix-ui/react-radio-group": "^1.2.0",
    "@radix-ui/react-select": "^2.1.0",
    "@radix-ui/react-switch": "^1.1.0",
    "@radix-ui/react-tabs": "^1.1.0",
    "@radix-ui/react-tooltip": "^1.1.0",
    "@radix-ui/react-visually-hidden": "^1.1.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.5.0",
    "lucide-react": "^0.400.0",
    "framer-motion": "^11.0.0"
  }
}
```

### 2.2 Component Scaffold Template

```typescript
// components/ui/ComponentName/ComponentName.tsx
'use client'

import { forwardRef } from 'react'
import type { ElementRef, ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/utils'

interface ComponentNameProps extends ComponentPropsWithoutRef<'div'> {
  // Prop definitions
}

const ComponentName = forwardRef<ElementRef<'div'>, ComponentNameProps>(
  function ComponentName({ className, children, ...props }, ref) {
    return (
      <div
        ref={ref}
        data-testid="component-name"
        className={cn(/* base styles */, className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)

export { ComponentName }
```

---

## 3. Button

### 3.1 Purpose

Buttons trigger actions throughout the platform — submitting forms, opening modals, navigating, and performing mutations. The button system must communicate intent, hierarchy, and state at a glance. Use Button for any clickable action that does not navigate to a new page (use Link for navigation).

### 3.2 Variants

| Variant | Use Case | Visual Style |
|---------|----------|-------------|
| `primary` | Primary CTA (submit, continue, save, create program) | Brand-500 solid fill, white text, hover darkens |
| `secondary` | Alternative actions (cancel, back, skip) | White fill, brand border, brand text |
| `tertiary` | Low-emphasis actions (clear filters, collapse) | No border or fill, text-only with hover bg |
| `danger` | Destructive actions (delete program, remove recipient) | Red-600 fill, white text |
| `ghost` | Toolbar/table row actions (edit, duplicate) | Fully transparent, subtle hover bg |

### 3.3 Sizes

| Size | Height | Horizontal Padding | Font Size | Icon Gap |
|------|--------|-------------------|-----------|----------|
| `sm` | 32px | px-3 py-1.5 | text-sm (14px) | gap-1.5 |
| `md` | 40px | px-4 py-2 | text-sm (14px) | gap-2 |
| `lg` | 48px | px-6 py-2.5 | text-base (16px) | gap-2 |
| `xl` | 56px | px-8 py-3 | text-base (16px) | gap-2.5 |

### 3.4 Props API

```typescript
interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  /** Visual variant */
  variant?: 'primary' | 'secondary' | 'tertiary' | 'danger' | 'ghost'
  /** Size preset */
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** If true, renders full-width (block) */
  fullWidth?: boolean
  /** If true, renders as a pill (fully rounded, radius-full) */
  pill?: boolean
  /** Loading state — shows spinner, disables interaction */
  loading?: boolean
  /** Icon rendered before children (left side) */
  leftIcon?: React.ReactNode
  /** Icon rendered after children (right side) */
  rightIcon?: React.ReactNode
  /** If true, renders as icon-only (square aspect ratio) */
  iconOnly?: boolean
  /** If true, shows only on hover (for table row actions) */
  showOnHover?: boolean
}
```

### 3.5 Behavioral States

| State | Visual | Implementation |
|-------|--------|---------------|
| **Default** | Solid fill (primary) or outlined (secondary) | Normal styling per variant |
| **Hover** | Darker bg (primary), light bg (secondary/ghost) | `hover:` variant in Tailwind |
| **Active** | Even darker bg, slight scale-down | `active:scale-[0.97]` |
| **Focus** | Brand-colored focus ring | `focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2` |
| **Disabled** | 50% opacity, cursor not-allowed | `disabled:opacity-50 disabled:cursor-not-allowed` |
| **Loading** | Spinner replaces left icon, pointer-events none | `aria-busy="true"`, `animate-spin` |

### 3.6 Loading State Detail

```typescript
// Spinner implementation inside Button
{loading && (
  <span
    className="inline-block animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full shrink-0"
    aria-hidden="true"
  />
)}
```

- Spinner replaces the `leftIcon` slot when `loading` is true
- Button text remains visible to preserve context
- The button's pointer-events are disabled during loading
- `aria-busy="true"` is set on the button element

### 3.7 Icon Support

- **Left icon:** Rendered before children, auto-sized to 16px (sm/md) or 20px (lg/xl)
- **Right icon:** Rendered after children, same sizing
- **Icon-only:** Equal width/height (square), `aria-label` required, throws dev warning if missing

```typescript
// Icon-only sizing
iconOnly && cn(
  size === 'sm' && 'w-8 px-0',
  size === 'md' && 'w-10 px-0',
  size === 'lg' && 'w-12 px-0',
  size === 'xl' && 'w-14 px-0',
)
```

### 3.8 Dark Mode

| Variant | Dark Mode Style |
|---------|----------------|
| primary | `dark:bg-brand-400 dark:text-gray-900 dark:hover:bg-brand-300` |
| secondary | `dark:bg-gray-800 dark:text-brand-300 dark:border-gray-600 dark:hover:bg-gray-700` |
| tertiary | `dark:text-brand-300 dark:hover:bg-gray-800` |
| ghost | `dark:text-gray-400 dark:hover:bg-gray-800` |

### 3.9 Responsive Rules

- Full-width (`fullWidth`) automatically on mobile for CTA buttons
- Icon labels hidden on mobile for toolbar buttons (`showOnHover` becomes always visible)
- Touch targets minimum 44×44px on touch devices

### 3.10 Accessibility (WCAG Compliance)

| Requirement | Implementation | WCAG Criterion |
|-------------|---------------|----------------|
| Role | Native `<button>` (implicit role="button") | 4.1.2 Name, Role, Value |
| Focus indicator | 2px brand ring, 2px offset, high contrast | 2.4.7 Focus Visible |
| Keyboard | Space/Enter activate naturally | 2.1.1 Keyboard |
| Disabled | `aria-disabled="true"` when disabled | 4.1.2 |
| Loading | `aria-busy="true"` set dynamically | 4.1.3 Status Messages |
| Contrast | All variants meet 4.5:1 minimum | 1.4.3 Contrast (Minimum) |
| Icon-only | `aria-label` required; no label = dev warning | 1.1.1 Non-text Content |
| Link-as-button | `role="button"` when using `<a>` tag | 4.1.2 |

### 3.11 Tailwind CSS Implementation Approach

Button uses a variant map pattern. Each variant is defined as a string of Tailwind classes, allowing easy maintenance and theming:

```typescript
const variantStyles = {
  primary: 'bg-brand-500 text-white hover:bg-brand-600 active:bg-brand-700 disabled:bg-brand-200 disabled:text-brand-400',
  secondary: 'bg-white text-brand-700 border border-brand-300 hover:bg-brand-50 active:bg-brand-100 disabled:border-gray-200 disabled:text-gray-400 disabled:bg-gray-50',
  tertiary: 'text-brand-700 bg-transparent hover:bg-brand-50 active:bg-brand-100 disabled:text-gray-400',
  danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 disabled:bg-red-200 disabled:text-red-400',
  ghost: 'text-text-secondary bg-transparent hover:bg-surface-tertiary active:bg-gray-200 disabled:text-gray-400',
}
```

Base classes are merged using `cn()`:

```typescript
const baseStyles =
  'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:pointer-events-none'

const sizeStyles = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
  xl: 'h-14 px-8 text-base gap-2.5',
}

return (
  <button
    className={cn(
      baseStyles,
      variantStyles[variant],
      sizeStyles[size],
      fullWidth && 'w-full',
      pill && 'rounded-full',
      iconOnly && iconOnlySize[size],
      showOnHover && 'opacity-0 group-hover:opacity-100',
      className,
    )}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    {...props}
  />
)
```

### 3.12 Animation / Motion Notes

- **Hover transition:** `transition-colors duration-150 ease-in-out`
- **Active press:** `active:scale-[0.97]` for tactile feedback
- **Spinner:** `animate-spin` (CSS keyframes, 0.75s linear infinite)
- **Show on hover:** `opacity-0 group-hover:opacity-100 transition-opacity duration-150`
- **Respects `prefers-reduced-motion`:** Spinner replaced with static indicator, scale transform disabled

### 3.13 Usage Examples

```typescript
// Primary CTA
<Button variant="primary" size="lg" onClick={handleSubmit}>
  Create Program
</Button>

// Secondary with icon
<Button variant="secondary" leftIcon={<ArrowLeft size={16} />}>
  Back
</Button>

// Loading state
<Button variant="primary" loading>
  Saving...
</Button>

// Danger (destructive)
<Button variant="danger" size="sm" onClick={handleDelete}>
  Delete Program
</Button>

// Icon-only with tooltip
<Button variant="ghost" iconOnly aria-label="Delete program">
  <Trash2 size={16} />
</Button>

// Full-width pill CTA
<Button variant="primary" fullWidth pill size="xl">
  Get Started
</Button>

// Hover-reveal action (in table row)
<Button variant="ghost" showOnHover iconOnly aria-label="Edit recipient">
  <Pencil size={14} />
</Button>
```

---

## 4. Input

### 4.1 Purpose

Text inputs capture structured data throughout the platform — program names, email addresses, phone numbers, search queries, delivery addresses, and password entries. Every input must communicate its state clearly at a glance: empty, filled, focused, invalid, disabled, or readonly.

### 4.2 Input Types

| Type | Purpose | Special Behavior |
|------|---------|-----------------|
| `text` | General text entry (names, titles, descriptions) | Standard input behavior |
| `email` | Email address capture | `type="email"` enables browser validation, email keyboard on mobile |
| `number` | Quantities, prices, budgets | Min/max validation, disables scroll wheel change on focus via `onWheelCapture` |
| `phone` | Phone number entry | Optional country code prefix slot, pattern validation |
| `password` | Secret/password entry | Built-in visibility toggle button, `autocomplete` prop support |
| `search` | Search query input | Clear button always visible when value present, Escape clears |

### 4.3 Props API

```typescript
interface InputProps extends Omit<ComponentPropsWithoutRef<'input'>, 'size'> {
  /** Input type that determines behavior */
  type?: 'text' | 'email' | 'number' | 'phone' | 'password' | 'search'
  /** Label displayed above the input */
  label?: string
  /** Helper text displayed below the input */
  hint?: string
  /** Error message (sets error visual state) */
  error?: string
  /** Placeholder text inside the input */
  placeholder?: string
  /** Max character length for text types */
  maxLength?: number
  /** If true, shows a character count below the input */
  showCharCount?: boolean
  /** Icon placed inside the input on the left side */
  leftIcon?: React.ReactNode
  /** Icon placed inside the input on the right side */
  rightIcon?: React.ReactNode
  /** If true, shows a clear (X) button when value is non-empty */
  clearable?: boolean
  /** Size variant affecting height and font size */
  size?: 'sm' | 'md' | 'lg'
  /** Controlled value */
  value?: string
  /** Change handler */
  onChange?: React.ChangeEventHandler<HTMLInputElement>
}
```

### 4.4 Behavioral States

| State | Visual | Implementation |
|-------|--------|---------------|
| **Default** | Light border, white bg, dark text | `border-border bg-surface text-text-primary` |
| **Hover** | Slightly darker border | `hover:border-gray-400` |
| **Focus** | Brand-colored border + 2px ring | `focus-within:border-brand-500 ring-2 ring-brand-500/20` |
| **Error** | Red border + red ring + error message | `border-error ring-2 ring-error/20` |
| **Disabled** | Gray bg, muted text, no interaction | `bg-gray-100 text-text-tertiary cursor-not-allowed border-gray-200` |
| **Readonly** | Light gray bg, cursor default | `bg-gray-50 text-text-secondary cursor-default border-gray-200` |

### 4.5 Prefix/Suffix Icons

```typescript
// Left icon (prefix) — rendered inside the input wrapper
{leftIcon && (
  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none">
    {leftIcon}
  </span>
)}

// The input gets padding-left to accommodate the icon
cn(leftIcon && 'pl-10', rightIcon && 'pr-10')
```

### 4.6 Character Count

```typescript
// Rendered below the input, right-aligned
{showCharCount && maxLength && (
  <span
    className={cn(
      'text-xs mt-1 block text-right',
      currentLength >= maxLength ? 'text-error' : currentLength >= maxLength * 0.8 ? 'text-warning' : 'text-text-tertiary',
    )}
    aria-live="polite"
  >
    {currentLength}/{maxLength}
  </span>
)}
```

- Counter turns amber (warning) at 80% of limit
- Counter turns red (error) at 100% of limit
- `aria-live="polite"` announces count to screen readers when near limit

### 4.7 Password Visibility Toggle

```typescript
// When type="password", renders a toggle button as the right icon
{type === 'password' && (
  <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary transition-colors"
    tabIndex={-1}  // Not in tab order; password field remains focusable
    aria-label={showPassword ? 'Hide password' : 'Show password'}
  >
    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
  </button>
)}
```

### 4.8 Clearable (Search & Text)

```typescript
// Clear button for search/text types
{clearable && value && value.length > 0 && (
  <button
    type="button"
    onClick={(e) => {
      const nativeEvent = e.nativeEvent as any
      const fakeEvent = {
        target: { value: '' },
        currentTarget: { value: '' },
      } as React.ChangeEvent<HTMLInputElement>
      onChange?.(fakeEvent)
      // Refocus the input after clearing
      inputRef.current?.focus()
    }}
    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary transition-colors"
    aria-label="Clear input"
  >
    <X size={16} />
  </button>
)}
```

- For `type="search"`, pressing Escape also clears the input
- After clearing, input refocuses for continued typing

### 4.9 Responsive Rules

- Inputs are full-width by default on all screen sizes
- Max-width constraint applied via parent container or `className` prop
- Touch targets maintain minimum 44×44px on mobile (even sm size)
- `size="lg"` used on mobile for better touch target area
- Label stacks above input on all screen sizes (no inline labels on mobile)

### 4.10 Accessibility (WCAG Compliance)

| Requirement | Implementation | WCAG Criterion |
|-------------|---------------|----------------|
| Label | `<label>` with `htmlFor` linking to input `id` via React `useId()` | 1.3.1 Info and Relationships, 2.4.6 Headings and Labels |
| Error association | `aria-describedby={errorId}` connects input to error message | 3.3.1 Error Identification |
| Invalid state | `aria-invalid={!!error}` dynamically set | 3.3.1 |
| Required | `aria-required={required}` set when required | 3.3.2 Labels or Instructions |
| Hint text | Connected via `aria-describedby` alongside error | 3.3.2 |
| Placeholder | Never used as the sole label; always paired with visible label | 2.4.6 |
| Password toggle | `aria-label` reflects current state (Show/Hide) | 1.1.1 |
| Clear button | `aria-label="Clear input"` | 1.1.1 |
| Character count | `aria-live="polite"` region for dynamic updates | 4.1.3 Status Messages |
| Focus order | Tab order matches visual order | 2.4.3 Focus Order |

### 4.11 Tailwind CSS Implementation Approach

```typescript
const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input({ className, type = 'text', label, error, hint, leftIcon, rightIcon, clearable, showCharCount, maxLength, size = 'md', value, onChange, ...props }, ref) {
    const id = useId()
    const errorId = `${id}-error`
    const hintId = `${id}-hint`
    const counterId = `${id}-counter`

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-text-primary mb-1.5">
            {label}
          </label>
        )}

        <div
          className={cn(
            'relative flex items-center rounded-lg border transition-all duration-150',
            error ? 'border-error ring-2 ring-error/20' : 'focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20',
            disabled && 'bg-gray-100 cursor-not-allowed',
            size === 'sm' && 'h-8',
            size === 'md' && 'h-10',
            size === 'lg' && 'h-12',
          )}
        >
          {leftIcon && (
            <span className="absolute left-3 text-text-tertiary pointer-events-none">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={id}
            type={type === 'password' && showPassword ? 'text' : type}
            value={value}
            onChange={onChange}
            disabled={disabled}
            readOnly={readOnly}
            className={cn(
              'h-full w-full bg-transparent outline-none text-text-primary placeholder:text-text-tertiary',
              'disabled:cursor-not-allowed disabled:text-text-tertiary',
              size === 'sm' && 'text-sm px-3',
              size === 'md' && 'text-sm px-4',
              size === 'lg' && 'text-base px-4',
              leftIcon && (size === 'sm' ? 'pl-8' : 'pl-10'),
              (rightIcon || clearable || type === 'password') && (size === 'sm' ? 'pr-8' : 'pr-10'),
              className,
            )}
            aria-invalid={!!error || undefined}
            aria-describedby={cn(
              error && errorId,
              hint && !error && hintId,
            ) || undefined}
            {...props}
          />

          {type === 'password' && <PasswordToggle />}
          {(clearable || type === 'search') && value && <ClearButton />}
          {rightIcon && type !== 'password' && (
            <span className="absolute right-3 text-text-tertiary pointer-events-none">
              {rightIcon}
            </span>
          )}
        </div>

        {error && <p id={errorId} className="mt-1.5 text-xs text-error" role="alert">{error}</p>}
        {hint && !error && <p id={hintId} className="mt-1.5 text-xs text-text-tertiary">{hint}</p>}
        {showCharCount && maxLength && <CharCount />}
      </div>
    )
  }
)
```

### 4.12 Animation / Motion Notes

- **Focus ring transition:** `transition-all duration-150` on the wrapper div
- **Password toggle icon:** `transition-colors duration-150` on the button
- **Character count change:** No animation; immediate update for accuracy
- **Clear button:** Instant action with no animation

### 4.13 Usage Examples

```typescript
// Basic text input with label
<Input
  label="Program Name"
  placeholder="e.g. Diwali Client Appreciation 2026"
  required
/>

// Email with left icon and error state
<Input
  type="email"
  label="Work Email"
  value={email}
  onChange={handleEmailChange}
  error={emailError ? 'Please enter a valid email address' : undefined}
  leftIcon={<Mail size={16} />}
  placeholder="name@company.com"
/>

// Search with clear button
<Input
  type="search"
  placeholder="Search products..."
  clearable
  leftIcon={<Search size={16} />}
/>

// Password with visibility toggle
<Input
  type="password"
  label="Password"
  placeholder="Enter your password"
  autoComplete="current-password"
/>

// Phone input
<Input
  type="phone"
  label="Phone Number"
  placeholder="+91 98765 43210"
  pattern="[+][0-9]{1,3}[0-9]{10}"
  leftIcon={<Phone size={16} />}
/>

// With character count
<Input
  label="Gift Message"
  maxLength={200}
  showCharCount
  placeholder="Write a personal note..."
/>

// Number input for budget
<Input
  type="number"
  label="Per-Recipient Budget"
  leftIcon={<span className="text-text-tertiary font-medium">₹</span>}
  min={0}
  step={1}
/>

// Disabled state
<Input label="Delivery Address" value="Mumbai, Maharashtra" disabled />
```

---

## 5. Textarea

### 5.1 Purpose

Multi-line text input for longer-form content — gift messages, delivery instructions, product descriptions, internal notes, and address fields. The textarea must handle growth, character limits, and resize behavior gracefully.

### 5.2 Props API

```typescript
interface TextareaProps extends Omit<ComponentPropsWithoutRef<'textarea'>, 'size'> {
  /** Label displayed above the textarea */
  label?: string
  /** Error message (sets error visual state) */
  error?: string
  /** Helper/instruction text below the textarea */
  hint?: string
  /** Max character length */
  maxLength?: number
  /** If true, shows character count below the textarea */
  showCharCount?: boolean
  /** Resize behavior: none (default for gift messages), vertical (recommended for UX) */
  resize?: 'none' | 'vertical' | 'both'
  /** If true, automatically grows height as user types */
  autoGrow?: boolean
  /** Minimum rows to display when empty */
  minRows?: number
  /** Maximum rows before scrolling (only when autoGrow is true) */
  maxRows?: number
  /** Placeholder text */
  placeholder?: string
}
```

### 5.3 Behavioral States

Same state system as Input: default, hover (on wrapper), focus, error, disabled, readonly.

### 5.4 Auto-Grow Implementation

```typescript
const textareaRef = useRef<HTMLTextAreaElement>(null)
const lineHeight = 20 // px, based on text-sm line-height

useEffect(() => {
  if (!autoGrow || !textareaRef.current) return
  const el = textareaRef.current
  el.style.height = 'auto'
  const newHeight = Math.max(el.scrollHeight, (minRows || 3) * lineHeight)
  const maxHeight = maxRows ? maxRows * lineHeight : Infinity
  el.style.height = `${Math.min(newHeight, maxHeight)}px`
  if (newHeight > maxHeight) {
    el.style.overflowY = 'auto'
  } else {
    el.style.overflowY = 'hidden'
  }
}, [value, autoGrow, minRows, maxRows])
```

### 5.5 Character Limit with Visual Proximity Warning

```typescript
{showCharCount && maxLength && (
  <div className="flex justify-between items-center mt-1.5">
    {hint && <p className="text-xs text-text-tertiary">{hint}</p>}
    <span
      className={cn(
        'text-xs ml-auto',
        value.length >= maxLength ? 'text-error font-medium' : value.length >= maxLength * 0.8 ? 'text-warning' : 'text-text-tertiary',
      )}
      aria-live="polite"
      aria-label={`${value.length} characters of ${maxLength} maximum`}
    >
      {value.length}/{maxLength}
    </span>
  </div>
)}
```

### 5.6 Resize Options

```typescript
const resizeStyles = {
  none: 'resize-none',
  vertical: 'resize-y',
  both: 'resize',
}
// Default resize is 'vertical' for UX flexibility
```

### 5.7 Responsive Rules

- Full-width by default on all screen sizes
- `minRows={3}` on mobile for adequate touch target
- `maxRows={10}` maximum before scroll on desktop
- Touch-friendly: min 44px height even with `minRows={2}`

### 5.8 Accessibility

| Requirement | Implementation |
|-------------|---------------|
| Label | `<label>` with `htmlFor` linked via `useId()` |
| Error | `aria-describedby` linking to error message |
| Invalid | `aria-invalid={!!error}` |
| Character count | `aria-live="polite"` on counter |
| Resize indicator | Native textarea grip is accessible by default |

### 5.9 Tailwind CSS Implementation

```typescript
const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, label, error, hint, maxLength, showCharCount, resize = 'vertical', autoGrow = false, minRows = 3, maxRows = 10, ...props }, ref) {
    // Uses the same wrapper pattern as Input
    return (
      <div className="w-full">
        {label && <label htmlFor={id} className="block text-sm font-medium text-text-primary mb-1.5">{label}</label>}
        <textarea
          ref={mergedRef}
          id={id}
          className={cn(
            'w-full rounded-lg border bg-surface px-4 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary outline-none transition-all duration-150',
            error ? 'border-error ring-2 ring-error/20' : 'border-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20',
            'disabled:bg-gray-100 disabled:text-text-tertiary disabled:cursor-not-allowed',
            'readonly:bg-gray-50 readonly:text-text-secondary readonly:cursor-default',
            resizeStyles[resize],
            autoGrow && 'overflow-hidden',
            className,
          )}
          rows={minRows}
          {...props}
        />
        {/* Character count and hint */}
      </div>
    )
  }
)
```

### 5.10 Usage Examples

```typescript
// Standard textarea
<Textarea
  label="Gift Message"
  placeholder="Write a personal message for the recipient..."
/>

// With character limit and count
<Textarea
  label="Delivery Instructions"
  maxLength={500}
  showCharCount
  placeholder="Special delivery instructions for the courier..."
  hint="Include gate code, floor number, or landmark"
/>

// Auto-grow textarea (for notes/comments)
<Textarea
  label="Internal Notes"
  autoGrow
  minRows={2}
  maxRows={8}
  placeholder="Add internal notes about this program..."
/>

// No resize (fixed height, for gift messages)
<Textarea
  label="Gift Message"
  resize="none"
  maxLength={300}
  showCharCount
  placeholder="Write your message..."
/>
```

---

## 6. Select

### 6.1 Purpose

Select inputs let users choose from a list of options — selecting recipients, choosing product categories, setting delivery cities, filtering statuses. The platform implements a hybrid approach: native `<select>` on mobile for OS-level pickers, custom styled dropdown on desktop for rich interactivity.

### 6.2 Props API

```typescript
interface SelectOption {
  value: string
  label: string
  disabled?: boolean
  /** Optional group label for grouped options */
  group?: string
}

interface SelectProps {
  /** Label displayed above the select */
  label?: string
  /** Error message */
  error?: string
  /** Helper/instruction text */
  hint?: string
  /** Placeholder shown when no value selected */
  placeholder?: string
  /** Available options */
  options: SelectOption[]
  /** Selected value (single) or values (multi) */
  value?: string | string[]
  /** Change handler */
  onChange?: (value: string | string[]) => void
  /** If true, allows selecting multiple options */
  multi?: boolean
  /** If true, shows a search input to filter options */
  searchable?: boolean
  /** Size variant */
  size?: 'sm' | 'md' | 'lg'
  /** Disabled state */
  disabled?: boolean
  /** Required field */
  required?: boolean
}
```

### 6.3 Implementation Strategy

**Desktop (>768px):** Custom dropdown built with Radix UI `Select` or `Popover` + `Command` for searchable multi-select.

**Mobile (<=768px):** Native `<select>` element renders the OS-specific picker for better scrolling, zoom, and touch behavior.

```typescript
const isDesktop = useMediaQuery('(min-width: 768px)')

if (!isDesktop && !multi) {
  return <NativeSelect {...props} />
}
return <CustomSelect {...props} />
```

### 6.4 Behavioral States

| State | Trigger Visual | Dropdown Visual |
|-------|---------------|----------------|
| Default | Same as Input (border + bg) | White bg, border, shadow |
| Hover | Darker border | — |
| Focus | Brand border + ring | — |
| Error | Red border + ring | — |
| Disabled | Gray bg, muted text | — |
| Open | Trigger gets active border | Items: hover bg, checkmark |
| Empty | Placeholder text shown | "No options" message |

### 6.5 Multi-Select with Tags

```typescript
// Selected values render as removable tags inside the trigger area
{multi && selectedValues.length > 0 && (
  <div className="flex flex-wrap gap-1 max-w-[calc(100%-24px)]">
    {selectedValues.slice(0, maxVisible).map(v => (
      <Tag
        key={v}
        variant="brand"
        size="sm"
        removable
        onRemove={() => removeValue(v)}
      >
        {getLabel(v)}
      </Tag>
    ))}
    {selectedValues.length > maxVisible && (
      <Tag variant="default" size="sm">
        +{selectedValues.length - maxVisible} more
      </Tag>
    )}
  </div>
)}
```

### 6.6 Searchable Select (Desktop)

```typescript
// Uses cmdk (Command) for search within dropdown
const [searchQuery, setSearchQuery] = useState('')
const filteredOptions = options.filter(opt =>
  opt.label.toLowerCase().includes(searchQuery.toLowerCase())
)

// Clear search on selection
const handleSelect = (value: string) => {
  setSearchQuery('')
  onChange?.(multi ? [...(selected as string[]), value] : value)
}
```

### 6.7 Responsive Rules

- Mobile: Native select (full-width, uses OS picker)
- Tablet/Desktop: Custom dropdown with search for long lists
- Multi-select tags wrap on small screens with "+N more" truncation
- Dropdown max-height constrained to 50vh with scroll

### 6.8 Accessibility (WCAG Compliance)

| Requirement | Implementation |
|-------------|---------------|
| Combobox | `role="combobox"` on trigger, `aria-haspopup="listbox"` |
| Listbox | `role="listbox"` on options container |
| Option | `role="option"`, `aria-selected` on each option |
| Active | `aria-activedescendant` on trigger pointing to focused option |
| Expanded | `aria-expanded` on trigger (true/false) |
| Label | `aria-labelledby` on listbox pointing to label |
| Native | Native `<select>` has built-in accessibility |
| Keyboard | Arrow keys navigate, Enter/Space selects, Escape closes |

### 6.9 Tailwind CSS Implementation

The trigger follows the exact same `cn()` pattern as Input for visual consistency. Options use:

```typescript
// Option item styles
'px-3 py-2 text-sm cursor-pointer flex items-center gap-2 transition-colors',
'hover:bg-brand-50 data-[highlighted]:bg-brand-50',
'data-[selected]:bg-brand-50 data-[selected]:text-brand-700',
'data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed',
```

### 6.10 Usage Examples

```typescript
// Single select (desktop custom, mobile native)
<Select
  label="Delivery City"
  placeholder="Select a city"
  options={[
    { value: 'mumbai', label: 'Mumbai' },
    { value: 'delhi', label: 'Delhi NCR' },
    { value: 'bangalore', label: 'Bangalore' },
    { value: 'pune', label: 'Pune' },
  ]}
  value={city}
  onChange={setCity}
/>

// Multi-select with search
<Select
  label="Product Categories"
  placeholder="Select categories..."
  options={productCategories}
  multi
  searchable
  value={selectedCategories}
  onChange={setSelectedCategories}
/>

// With error
<Select
  label="Recipient Group"
  options={groups}
  value={selectedGroup}
  onChange={setSelectedGroup}
  error="Please select a recipient group"
/>

// Disabled
<Select
  label="Country"
  options={[/* ... */]}
  value="india"
  disabled
/>
```

---

## 7. Checkbox & Radio

### 7.1 Purpose

Checkboxes handle multi-select from a set of options; radio buttons handle single-select from a set of mutually exclusive options. Both employ custom styling consistent with the luxury brand while using Radix UI primitives for full accessibility.

### 7.2 Checkbox Props API

```typescript
interface CheckboxProps extends Omit<ComponentPropsWithoutRef<typeof RadixCheckbox.Root>, 'checked'> {
  /** Label text displayed next to the checkbox */
  label?: string
  /** Label position */
  labelPosition?: 'left' | 'right'
  /** Indeterminate state (e.g., "Select all" with partial selection) */
  indeterminate?: boolean
  /** Error message */
  error?: string
  /** Size preset */
  size?: 'sm' | 'md' | 'lg'
}
```

### 7.3 Checkbox Implementation

Uses `@radix-ui/react-checkbox` for accessible primitives.

```typescript
const Checkbox = forwardRef<ElementRef<typeof RadixCheckbox.Root>, CheckboxProps>(
  function Checkbox({ className, label, labelPosition = 'right', error, indeterminate, size = 'md', ...props }, ref) {
    const id = useId()

    return (
      <div className="flex flex-col gap-1">
        <div className={cn('flex items-center gap-3', labelPosition === 'left' && 'flex-row-reverse justify-end')}>
          <RadixCheckbox.Root
            ref={ref}
            id={id}
            className={cn(
              'flex items-center justify-center rounded border-2 transition-all duration-150 shrink-0',
              'focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
              'data-[state=checked]:bg-brand-500 data-[state=checked]:border-brand-500',
              'data-[state=unchecked]:border-gray-300 data-[state=unchecked]:bg-white',
              'data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed',
              error && 'data-[state=unchecked]:border-error data-[state=unchecked]:ring-1 data-[state=unchecked]:ring-error/30',
              size === 'sm' && 'h-4 w-4',
              size === 'md' && 'h-5 w-5',
              size === 'lg' && 'h-6 w-6',
              className,
            )}
            {...props}
          >
            <RadixCheckbox.Indicator className="text-white flex items-center justify-center">
              {indeterminate ? (
                <Minus className={cn(size === 'sm' ? 'h-2 w-2' : 'h-3 w-3')} />
              ) : (
                <Check className={cn(size === 'sm' ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5')} strokeWidth={3} />
              )}
            </RadixCheckbox.Indicator>
          </RadixCheckbox.Root>

          {label && (
            <label
              htmlFor={id}
              className={cn(
                'text-text-primary cursor-pointer select-none',
                size === 'sm' && 'text-xs',
                size === 'md' && 'text-sm',
                size === 'lg' && 'text-base',
                props.disabled && 'opacity-50 cursor-not-allowed',
              )}
            >
              {label}
            </label>
          )}
        </div>
        {error && <p className="text-xs text-error mt-0.5" role="alert">{error}</p>}
      </div>
    )
  }
)
```

### 7.4 Checkbox Group

```typescript
interface CheckboxGroupProps {
  /** Group label */
  label?: string
  /** Options with value and label */
  options: { value: string; label: string; disabled?: boolean }[]
  /** Currently selected values */
  values: string[]
  /** Change handler receiving updated array */
  onChange: (values: string[]) => void
  /** Error message */
  error?: string
  /** Orientation */
  orientation?: 'horizontal' | 'vertical'
  /** If true, shows "Select All" checkbox at top */
  selectAll?: boolean
  /** Size */
  size?: 'sm' | 'md' | 'lg'
}

const CheckboxGroup = ({ label, options, values, onChange, error, orientation = 'vertical', selectAll = false, size = 'md' }: CheckboxGroupProps) => {
  const allSelected = options.every(o => values.includes(o.value))
  const partialSelected = !allSelected && options.some(o => values.includes(o.value))

  const handleSelectAll = () => {
    if (allSelected) {
      onChange([])
    } else {
      onChange(options.map(o => o.value))
    }
  }

  return (
    <fieldset className="space-y-2">
      {label && <legend className="text-sm font-medium text-text-primary">{label}</legend>}
      {selectAll && (
        <Checkbox
          label="Select All"
          checked={allSelected}
          indeterminate={partialSelected}
          onChange={handleSelectAll}
          size={size}
        />
      )}
      <div className={cn(
        'flex gap-4',
        orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap',
      )}>
        {options.map(option => (
          <Checkbox
            key={option.value}
            label={option.label}
            checked={values.includes(option.value)}
            onCheckedChange={(checked) => {
              if (checked) {
                onChange([...values, option.value])
              } else {
                onChange(values.filter(v => v !== option.value))
              }
            }}
            disabled={option.disabled}
            size={size}
          />
        ))}
      </div>
      {error && <p className="text-xs text-error" role="alert">{error}</p>}
    </fieldset>
  )
}
```

### 7.5 Radio Props API

```typescript
interface RadioGroupProps {
  /** Options with value, label, and optional disabled */
  options: { value: string; label: string; disabled?: boolean }[]
  /** Currently selected value */
  value?: string
  /** Change handler */
  onChange?: (value: string) => void
  /** Group label (rendered as legend) */
  label?: string
  /** Error message */
  error?: string
  /** Orientation */
  orientation?: 'horizontal' | 'vertical'
  /** Size */
  size?: 'sm' | 'md' | 'lg'
}
```

### 7.6 Radio Implementation

Uses `@radix-ui/react-radio-group`:

```typescript
const RadioGroup = forwardRef<ElementRef<typeof RadixRadioGroup.Root>, RadioGroupProps>(
  function RadioGroup({ className, options, label, error, orientation = 'vertical', size = 'md', ...props }, ref) {
    return (
      <fieldset className="space-y-1">
        {label && <legend className="text-sm font-medium text-text-primary mb-2">{label}</legend>}
        <RadixRadioGroup.Root
          ref={ref}
          className={cn(
            'flex gap-4',
            orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap',
            className,
          )}
          {...props}
        >
          {options.map(option => {
            const optionId = `${id}-${option.value}`
            return (
              <div key={option.value} className="flex items-center gap-3">
                <RadixRadioGroup.Item
                  value={option.value}
                  id={optionId}
                  disabled={option.disabled}
                  className={cn(
                    'rounded-full border-2 transition-all duration-150 shrink-0',
                    'focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
                    'data-[state=checked]:border-brand-500',
                    'data-[state=unchecked]:border-gray-300',
                    'data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed',
                    size === 'sm' && 'h-4 w-4',
                    size === 'md' && 'h-5 w-5',
                    size === 'lg' && 'h-6 w-6',
                  )}
                >
                  <RadixRadioGroup.Indicator className="flex items-center justify-center">
                    <span className={cn(
                      'rounded-full bg-brand-500',
                      size === 'sm' && 'h-2 w-2',
                      size === 'md' && 'h-2.5 w-2.5',
                      size === 'lg' && 'h-3 w-3',
                    )} />
                  </RadixRadioGroup.Indicator>
                </RadixRadioGroup.Item>
                <label
                  htmlFor={optionId}
                  className={cn(
                    'text-text-primary cursor-pointer select-none',
                    size === 'sm' && 'text-xs',
                    size === 'md' && 'text-sm',
                    size === 'lg' && 'text-base',
                    option.disabled && 'opacity-50 cursor-not-allowed',
                  )}
                >
                  {option.label}
                </label>
              </div>
            )
          })}
        </RadixRadioGroup.Root>
        {error && <p className="text-xs text-error mt-1" role="alert">{error}</p>}
      </fieldset>
    )
  }
)
```

### 7.7 Behavioral States

| State | Checkbox Visual | Radio Visual |
|-------|----------------|-------------|
| Unchecked | White bg, gray border | White bg, gray border, empty center |
| Checked | Brand fill, white checkmark | Brand border, filled brand center dot |
| Indeterminate | Brand fill, white minus | N/A |
| Hover | Slightly darker border | Slightly darker border |
| Focus | Brand focus ring | Brand focus ring |
| Disabled | 50% opacity, no cursor | 50% opacity, no cursor |
| Error (unchecked) | Red border | Red border |

### 7.8 Responsive Rules

- Vertical orientation on mobile for easier touch targets
- Horizontal orientation on desktop where space permits
- Touch targets minimum 44px height (the label + checkbox area)
- `size="lg"` recommended on mobile for touch accuracy

### 7.9 Accessibility (WCAG Compliance)

| Requirement | Checkbox | Radio |
|-------------|----------|-------|
| Role | `role="checkbox"` (via Radix) | `role="radio"` (via Radix) |
| Checked | `aria-checked` (true/false/mixed) | `aria-checked` (true/false) |
| Group | `role="group"` on fieldset | `role="radiogroup"` |
| Label | `aria-labelledby` linking to label | Same |
| Keyboard | Space to toggle | Arrow keys to navigate, Space to select |
| Focus | Visible focus ring | Visible focus ring |
| Error | `aria-invalid` on group | `aria-invalid` on group |
| Required | `aria-required` on group | `aria-required` on group |

### 7.10 Tailwind CSS Implementation

Both use the same design token pattern:
- Border: `border-gray-300` (default), `border-brand-500` (checked), `border-error` (error)
- Background: `bg-white` (default), `bg-brand-500` (checked)
- Focus: `focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2`
- Transitions: `transition-all duration-150`

### 7.11 Usage Examples

```typescript
// Single checkbox
<Checkbox
  label="I agree to the terms and conditions"
  checked={agreed}
  onCheckedChange={setAgreed}
/>

// Indeterminate "Select All" checkbox
<Checkbox
  label="Select all recipients"
  indeterminate={someSelected && !allSelected}
  checked={allSelected}
  onCheckedChange={handleSelectAll}
/>

// Checkbox group with select all
<CheckboxGroup
  label="Product Categories"
  options={[
    { value: 'tech', label: 'Tech & Gadgets' },
    { value: 'luxury', label: 'Luxury & Premium' },
    { value: 'food', label: 'Food & Beverages' },
  ]}
  values={selectedCategories}
  onChange={setSelectedCategories}
  selectAll
  orientation="horizontal"
/>

// Radio group
<RadioGroup
  label="Delivery Method"
  options={[
    { value: 'direct', label: 'Direct to Recipient' },
    { value: 'bulk', label: 'Bulk to Office Address' },
    { value: 'store', label: 'Store Pickup' },
  ]}
  value={deliveryMethod}
  onChange={setDeliveryMethod}
/>

// Inline radio
<RadioGroup
  label="Gift Size"
  options={[
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium' },
    { value: 'large', label: 'Large' },
  ]}
  orientation="horizontal"
  value={size}
  onChange={setSize}
/>
```

---

## 8. Toggle / Switch

### 8.1 Purpose

Toggles represent binary settings — enabling/disabling features (auto-approve orders, gift wrapping, express delivery), toggling visibility (show/hide prices, show/hide recipient details), and switching between two states. They provide immediate visual feedback without requiring a form submission.

### 8.2 Props API

```typescript
interface ToggleProps extends Omit<ComponentPropsWithoutRef<typeof RadixSwitch.Root>, 'checked'> {
  /** Label text */
  label?: string
  /** Label position relative to toggle */
  labelPosition?: 'left' | 'right'
  /** If true, displays on/off text indicator */
  showStatus?: boolean
  /** Size preset */
  size?: 'sm' | 'md' | 'lg'
  /** Description text below the label */
  description?: string
}
```

### 8.3 Implementation

Uses `@radix-ui/react-switch`.

```typescript
const Toggle = forwardRef<ElementRef<typeof RadixSwitch.Root>, ToggleProps>(
  function Toggle({ className, label, labelPosition = 'left', size = 'md', showStatus, description, ...props }, ref) {
    const id = useId()

    const sizeMap = {
      sm: { root: 'h-5 w-9', thumb: 'h-3.5 w-3.5 data-[state=checked]:translate-x-[18px]' },
      md: { root: 'h-6 w-11', thumb: 'h-5 w-5 data-[state=checked]:translate-x-5' },
      lg: { root: 'h-7 w-14', thumb: 'h-6 w-6 data-[state=checked]:translate-x-7' },
    }

    return (
      <div className={cn(
        'flex items-center gap-3',
        labelPosition === 'right' && 'flex-row-reverse justify-end',
      )}>
        {(label || description) && (
          <div className="flex flex-col">
            {label && <span id={`${id}-label`} className="text-sm font-medium text-text-primary">{label}</span>}
            {description && <p className="text-xs text-text-tertiary mt-0.5">{description}</p>}
          </div>
        )}
        <RadixSwitch.Root
          ref={ref}
          id={id}
          className={cn(
            'relative rounded-full transition-colors duration-200 shrink-0',
            'data-[state=checked]:bg-brand-500 data-[state=unchecked]:bg-gray-300',
            'focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
            'data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed',
            sizeMap[size].root,
            className,
          )}
          aria-labelledby={label ? `${id}-label` : undefined}
          {...props}
        >
          <RadixSwitch.Thumb
            className={cn(
              'block rounded-full bg-white shadow-sm transition-transform duration-200',
              'data-[state=unchecked]:translate-x-0.5',
              sizeMap[size].thumb,
              showStatus && 'flex items-center justify-center text-[8px] font-bold',
            )}
          >
            {showStatus && props.checked !== undefined && (
              <span className={cn(
                'leading-none',
                props.checked ? 'text-brand-500' : 'text-gray-400',
              )}>
                {props.checked ? 'ON' : 'OFF'}
              </span>
            )}
          </RadixSwitch.Thumb>
        </RadixSwitch.Root>
      </div>
    )
  }
)
```

### 8.4 Behavioral States

| State | Visual |
|-------|--------|
| Off | Gray-300 track, white thumb, left-aligned |
| On | Brand-500 track, white thumb, right-aligned |
| Hover | Slightly darker track color |
| Focus | Brand focus ring on outer container |
| Disabled | 50% opacity, cursor not-allowed |

### 8.5 Accessibility

| Requirement | Implementation |
|-------------|---------------|
| Role | `role="switch"` via Radix UI |
| Checked | `aria-checked` managed by Radix |
| Label | `aria-labelledby` on Switch.Root |
| Focus | Visible focus ring |
| Keyboard | Space to toggle |
| Description | `aria-describedby` when description present |

### 8.6 Usage Examples

```typescript
// Simple toggle
<Toggle label="Auto-approve orders" checked={autoApprove} onCheckedChange={setAutoApprove} />

// Toggle with description
<Toggle
  label="Gift message required"
  description="Recipients must include a personal message"
  checked={messageRequired}
  onCheckedChange={setMessageRequired}
/>

// Label on left (default)
<Toggle label="Express delivery" size="sm" checked={express} onCheckedChange={setExpress} />

// Label on right
<Toggle label="Show prices" labelPosition="right" checked={showPrices} onCheckedChange={setShowPrices} />
```

---

## 9. Badge

### 9.1 Purpose

Badges convey status, categories, counts, and highlights at a glance — order status tags, product labels (New, Bestseller), notification counts, feature flags, and online/offline indicators.

### 9.2 Variants

| Variant | Use Case | Visual |
|---------|----------|--------|
| `default` | Generic status or count | Gray-100 bg, gray-700 text |
| `success` | Confirmed, delivered, completed, active | Green bg (#ebfbee), green text (#2b8a3e) |
| `warning` | Pending, awaiting review, processing | Amber bg (#fff3e0), amber text (#e67700) |
| `error` | Failed, cancelled, rejected | Red bg (#ffe0e0), red text (#c92a2a) |
| `info` | Informational, note | Blue bg (#e7f5ff), blue text (#1971c2) |
| `new` | New product, new feature | Brand-500 bg, white text |
| `bestseller` | Top-selling product | Amber-100 bg, amber-800 text |

### 9.3 Props API

```typescript
interface BadgeProps extends ComponentPropsWithoutRef<'span'> {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'new' | 'bestseller'
  size?: 'sm' | 'md' | 'lg'
  /** If true, renders as a small dot (status indicator, no text) */
  dot?: boolean
  /** Position for absolute overlay on parent (e.g., top-right on card) */
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
}
```

### 9.4 Size Presets

| Size | Height | Font | Padding |
|------|--------|------|---------|
| `sm` | 18px | text-xs (12px) | px-1.5 py-0.5 |
| `md` | 22px | text-xs (12px) | px-2 py-0.5 |
| `lg` | 26px | text-sm (14px) | px-2.5 py-1 |

### 9.5 Dot Variant

```typescript
// Small colored circle, no text — for avatar status indicators
{dot && (
  <span
    className={cn(
      'inline-block rounded-full',
      size === 'sm' && 'h-1.5 w-1.5',
      size === 'md' && 'h-2 w-2',
      size === 'lg' && 'h-2.5 w-2.5',
      variant === 'success' && 'bg-success',
      variant === 'warning' && 'bg-warning',
      variant === 'error' && 'bg-error',
      variant === 'info' && 'bg-info',
      variant === 'default' && 'bg-gray-400',
    )}
    aria-hidden="true"
  />
)}
```

### 9.6 Responsive Rules

- Badges shrink one size on mobile (lg → md, md → sm, sm stays sm)
- Dot badges remain the same size for visibility
- Positioned badges adjust offset on mobile (smaller gap from edge)

### 9.7 Accessibility

| Requirement | Implementation |
|-------------|---------------|
| Color not sole conveyer | Text or icon alongside color for all variant badges |
| Dot-only badges | `aria-label` required (e.g., "Online", "3 unread notifications") |
| Dynamic count | `role="status"` with `aria-live="polite"` for live count badges |
| Positioned | Ensure sufficient contrast against varying backgrounds |

### 9.8 Usage Examples

```typescript
// Status badge
<Badge variant="success">Delivered</Badge>

// New product badge on card
<div className="relative">
  <ProductCard />
  <Badge variant="new" position="top-right" size="sm">New</Badge>
</div>

// Online status dot (inside Avatar)
<Badge variant="success" dot />

// Notification count
<Badge variant="error" size="sm">3</Badge>

// Bestseller tag
<Badge variant="bestseller" size="sm">Bestseller</Badge>
```

---

## 10. Card

### 10.1 Purpose

Cards are the primary content containers — they display products, collections, testimonials, feature highlights, and dashboard metrics. Cards must be composable, visually consistent, and responsive across all breakpoints.

### 10.2 Card Types

| Type | Purpose | Visual Treatment |
|------|---------|-----------------|
| `default` | General content container | Standard border, shadow, padding |
| `product` | Product grid item | Image top, title, price, quick-add CTA |
| `collection` | Theme/curation showcase | Image background, overlay, title, count |
| `testimonial` | Client quote | Quote icon, text, avatar, name, company |
| `feature` | Platform feature highlight | Icon, title, description, optional CTA |
| `dashboard` | Data summary/metric | Large number, label, trend indicator, icon |

### 10.3 Props API

```typescript
interface CardProps extends ComponentPropsWithoutRef<'div'> {
  /** Card variant affecting layout and styling */
  variant?: 'default' | 'product' | 'collection' | 'testimonial' | 'feature' | 'dashboard'
  /** Padding level for content area */
  padding?: 'none' | 'sm' | 'md' | 'lg'
  /** Shadow depth */
  shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
  /** If true, elevates on hover (translate-y + shadow) */
  hoverable?: boolean
  /** If true, shows a 1px border */
  bordered?: boolean
  /** If true, renders as a clickable button */
  clickable?: boolean
  /** Image source URL (for product/collection) */
  image?: string
  /** Image aspect ratio */
  imageRatio?: 'square' | '4:3' | '16:9' | '3:2'
  /** Image overlay color (for collection cards) */
  imageOverlay?: boolean
  /** Badge overlay positioned on the image */
  badge?: React.ReactNode
}
```

### 10.4 Sub-Components

```typescript
// Composability pattern — Card acts as a compound component
Card.Image   // Image area with optional gradient overlay
Card.Content // Padding-controlled content area
Card.Title   // Title typography
Card.Description // Description text
Card.Meta    // Metadata row (price, date, company)
Card.Actions // CTA buttons, links at card bottom
Card.Footer  // Bottom section with top border separator
```

### 10.5 Behavioral States

| State | Visual |
|-------|--------|
| Default | Border + shadow-md, white bg |
| Hover (hoverable) | -translate-y-0.5, shadow-lg, transition |
| Active (clickable) | scale-[0.99], slight shadow reduction |
| Focus (clickable) | Focus ring on outermost container |

### 10.6 Responsive Rules

- Product cards: 2 columns on mobile, 3 on tablet (768px+), 4 on desktop (1024px+)
- Dashboard cards: 1 column on mobile, 2 on tablet, 4 on desktop
- Testimonial/Feature cards: 1 column mobile, 2 tablet, 3 desktop
- Collection cards: 2 columns mobile, 4 tablet, 6 desktop
- Image height scales with aspect ratio for consistent layout

### 10.7 Accessibility

| Requirement | Implementation |
|-------------|---------------|
| Interactive card | `role="button"` or `<a>` with proper focus management |
| Keyboard | Enter/Space activates clickable cards |
| Screen reader | `aria-label` providing context; `aria-describedby` for content |
| Image | `alt` text required on Card.Image |

### 10.8 Usage Examples

```typescript
// Product card
<Card variant="product" hoverable clickable>
  <Card.Image src={product.image} imageRatio="square" />
  <Card.Content>
    <Badge variant={product.isNew ? 'new' : 'default'} size="sm" position="top-right">
      {product.isNew ? 'New' : 'Premium'}
    </Badge>
    <Card.Title>{product.name}</Card.Title>
    <Card.Description>{product.description}</Card.Description>
    <Card.Meta>
      <span className="text-lg font-bold text-brand-600">₹{product.price}</span>
      <span className="text-xs text-text-tertiary line-through ml-2">₹{product.mrp}</span>
    </Card.Meta>
    <Card.Actions>
      <Button size="sm" variant="primary" fullWidth>Add to Program</Button>
    </Card.Actions>
  </Card.Content>
</Card>

// Dashboard metric card
<Card variant="dashboard" padding="lg" bordered>
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-text-tertiary">Active Programs</p>
      <p className="text-3xl font-bold text-text-primary mt-1">24</p>
    </div>
    <div className="h-12 w-12 rounded-lg bg-brand-50 flex items-center justify-center">
      <Gift className="h-6 w-6 text-brand-500" />
    </div>
  </div>
  <div className="flex items-center gap-1.5 mt-4 text-sm text-success">
    <TrendingUp size={16} />
    <span className="font-medium">12%</span>
    <span className="text-text-tertiary">from last month</span>
  </div>
</Card>

// Feature card
<Card variant="feature" padding="lg">
  <div className="h-12 w-12 rounded-xl bg-brand-100 flex items-center justify-center mb-4">
    <Truck className="h-6 w-6 text-brand-600" />
  </div>
  <Card.Title>Pan-India Delivery</Card.Title>
  <Card.Description>
    Deliver gifts to 20,000+ pin codes across India with real-time tracking.
  </Card.Description>
</Card>

// Testimonial card
<Card variant="testimonial" padding="lg">
  <Quote className="h-8 w-8 text-brand-200 mb-4" />
  <Card.Description className="italic">
    "UVACAS transformed our employee appreciation program. The platform is intuitive and our team loves the curated selections."
  </Card.Description>
  <div className="flex items-center gap-3 mt-6 pt-4 border-t border-border">
    <Avatar fallback="AK" size="sm" />
    <div>
      <p className="text-sm font-medium">Ananya Kapoor</p>
      <p className="text-xs text-text-tertiary">HR Head, TechCorp India</p>
    </div>
  </div>
</Card>

// Collection card
<Card variant="collection" className="relative overflow-hidden" clickable>
  <div className="aspect-[4/3] relative">
    <Image src={collection.image} alt={collection.name} fill className="object-cover" />
    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
  </div>
  <div className="absolute bottom-0 left-0 right-0 p-4">
    <Card.Title className="text-white">{collection.name}</Card.Title>
    <Card.Meta className="text-white/80 text-sm">{collection.count} products</Card.Meta>
  </div>
</Card>
```

---

## 11. Modal / Dialog

### 11.1 Purpose

Modals focus user attention on critical tasks — confirming destructive actions (delete program, remove recipient), composing gift messages, viewing product details, completing multi-step forms, and displaying enlarged media.

### 11.2 Props API

```typescript
interface ModalProps {
  /** Controls visibility */
  open: boolean
  /** Called when modal should close */
  onOpenChange: (open: boolean) => void
  /** Modal width preset */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'fullscreen' | 'fit'
  /** Title (rendered in header, linked via aria-labelledby) */
  title?: string
  /** Description for screen readers (aria-describedby) */
  description?: string
  /** If true, shows close button in header */
  showClose?: boolean
  /** If true, clicking backdrop closes the modal */
  closeOnBackdropClick?: boolean
  /** If true, pressing Escape closes */
  closeOnEscape?: boolean
  /** Content */
  children: React.ReactNode
  /** Footer content (typically action buttons) */
  footer?: React.ReactNode
  /** Animation variant */
  animation?: 'scale' | 'slide-up' | 'fade' | 'none'
  /** If true, prevents body scroll while open */
  scrollLock?: boolean
}
```

### 11.3 Implementation

Uses `@radix-ui/react-dialog` for accessibility primitives.

```typescript
const Modal = ({ open, onOpenChange, size = 'md', title, description, showClose = true, closeOnBackdropClick = true, closeOnEscape = true, children, footer, animation = 'scale' }: ModalProps) => {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay
          className={cn(
            'fixed inset-0 z-50 bg-black/40 backdrop-blur-sm',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=open]:fade-in data-[state=closed]:fade-out',
            'duration-200',
          )}
        />
        <RadixDialog.Content
          className={cn(
            'fixed z-50 bg-surface rounded-xl shadow-xl',
            'max-h-[85vh] overflow-y-auto',
            'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
            'w-[calc(100%-32px)]',
            size === 'sm' && 'max-w-sm',
            size === 'md' && 'max-w-lg',
            size === 'lg' && 'max-w-2xl',
            size === 'xl' && 'max-w-4xl',
            size === 'fullscreen' && 'w-screen h-screen max-w-none max-h-none rounded-none',
            size === 'fit' && 'max-w-fit',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'duration-200',
            animation === 'scale' && 'data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
            animation === 'slide-up' && 'data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-10 data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-10',
            animation === 'fade' && 'data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0',
          )}
          onEscapeKeyDown={closeOnEscape ? undefined : (e) => e.preventDefault()}
          onPointerDownOutside={closeOnBackdropClick ? undefined : (e) => e.preventDefault()}
        >
          {(title || showClose) && (
            <div className="flex items-start justify-between p-6 pb-0">
              <div className="flex-1 min-w-0">
                <RadixDialog.Title className="text-lg font-semibold text-text-primary">
                  {title}
                </RadixDialog.Title>
                {description && (
                  <RadixDialog.Description className="text-sm text-text-tertiary mt-1">
                    {description}
                  </RadixDialog.Description>
                )}
              </div>
              {showClose && (
                <RadixDialog.Close className="shrink-0 rounded-lg p-1.5 text-text-tertiary hover:text-text-primary hover:bg-surface-tertiary transition-colors ml-4">
                  <X size={20} />
                </RadixDialog.Close>
              )}
            </div>
          )}
          <div className="p-6">{children}</div>
          {footer && (
            <div className="flex items-center justify-end gap-3 p-6 pt-0 border-t border-border mt-2">
              {footer}
            </div>
          )}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}
```

### 11.4 Size Presets

| Size | Max Width | Use Case |
|------|-----------|----------|
| `sm` | 384px (sm) | Confirmations, alerts, short forms |
| `md` | 512px (lg) | Standard forms, detail views |
| `lg` | 672px (2xl) | Multi-step forms, product details |
| `xl` | 896px (4xl) | Complex forms, data tables, bulk edit |
| `fullscreen` | 100% | Media viewer, rich composition |
| `fit` | Content width | Minimal confirmation, tooltip-style |

### 11.5 Behavioral States

| State | Visual |
|-------|--------|
| Open | Backdrop fades in, content scales up |
| Close | Content scales down, backdrop fades out |
| Scroll | Content scrolls independently (max-h-[85vh]) |
| Focus trap | Tab cycles through modal elements only |

### 11.6 Responsive Rules

- Mobile: Full-width with 16px horizontal margin, top-aligned at 5vh
- Tablet+: Centered, max-width per size preset
- Fullscreen on mobile always
- Content padding reduces from p-6 to p-4 on mobile

### 11.7 Accessibility (WCAG Compliance)

| Requirement | Implementation | WCAG |
|-------------|---------------|------|
| Role | `role="dialog"`, `aria-modal="true"` | 4.1.2 |
| Title | `aria-labelledby` linking to Dialog.Title | 4.1.2 |
| Description | `aria-describedby` linking to Dialog.Description | 4.1.2 |
| Focus trap | Tab stays within modal (Radix handles) | 2.1.2 No Keyboard Trap |
| Escape | Escape key closes | 2.1.1 |
| Dismiss | Close button has `aria-label="Close"` | 1.1.1 |
| Scroll lock | Body overflow hidden while open | — |
| Backdrop | Click outside dismisses (configurable) | — |

### 11.8 Animation / Motion Notes

- **Fade:** backdrop fades in 200ms ease-out
- **Scale:** content zooms from 95% to 100% with fade
- **Slide-up:** content slides up 10px while fading in
- All animations respect `prefers-reduced-motion`: `motion-safe:` prefix

### 11.9 Usage Examples

```typescript
// Confirmation modal
<Modal
  open={showDeleteConfirm}
  onOpenChange={setShowDeleteConfirm}
  title="Delete Program"
  description="This action cannot be undone. All associated data will be permanently removed."
  size="sm"
  footer={
    <>
      <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
      <Button variant="danger" onClick={handleDelete}>Delete Program</Button>
    </>
  }
>
  <p className="text-sm text-text-secondary">
    Are you sure you want to delete "{programName}"?
  </p>
</Modal>

// Add recipient modal
<Modal
  open={showAddRecipient}
  onOpenChange={setShowAddRecipient}
  title="Add Recipient"
  size="md"
  footer={
    <>
      <Button variant="secondary" onClick={handleCancel}>Cancel</Button>
      <Button variant="primary" onClick={handleSave}>Save Recipient</Button>
    </>
  }
>
  <RecipientForm />
</Modal>

// Fullscreen product viewer
<Modal size="fullscreen" open={showProduct} onOpenChange={setShowProduct}>
  <ProductDetailView product={product} />
</Modal>
```

---

## 12. Drawer

### 12.1 Purpose

Drawers are side panels that provide additional context and actions without leaving the current page — filtering products, viewing order details, composing quick actions, editing recipient information.

### 12.2 Props API

```typescript
interface DrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Drawer anchor side */
  side?: 'left' | 'right'
  /** Drawer width preset */
  size?: 'sm' | 'md' | 'lg' | 'full'
  /** Header title */
  title?: string
  /** Content */
  children: React.ReactNode
  /** Footer (fixed at bottom) */
  footer?: React.ReactNode
  showClose?: boolean
  closeOnBackdropClick?: boolean
  closeOnEscape?: boolean
}
```

### 12.3 Implementation

```typescript
const Drawer = ({ open, onOpenChange, side = 'right', size = 'md', title, children, footer, showClose = true }: DrawerProps) => (
  <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
    <RadixDialog.Portal>
      <RadixDialog.Overlay
        className={cn(
          'fixed inset-0 z-40 bg-black/40',
          'data-[state=open]:animate-in data-[state=closed]:animate-out',
          'data-[state=open]:fade-in data-[state=closed]:fade-out',
          'duration-200',
        )}
      />
      <RadixDialog.Content
        className={cn(
          'fixed z-50 top-0 h-full bg-surface shadow-xl flex flex-col',
          'data-[state=open]:animate-in data-[state=closed]:animate-out',
          'duration-300 ease-in-out',
          side === 'right' && cn('right-0', 'data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right'),
          side === 'left' && cn('left-0', 'data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left'),
          size === 'sm' && 'w-80 max-sm:w-screen',
          size === 'md' && 'w-96 max-sm:w-screen',
          size === 'lg' && 'w-[480px] max-sm:w-screen',
          size === 'full' && 'w-screen',
        )}
      >
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
            <RadixDialog.Title className="text-lg font-semibold">{title}</RadixDialog.Title>
            {showClose && (
              <RadixDialog.Close className="rounded-lg p-1.5 text-text-tertiary hover:text-text-primary hover:bg-surface-tertiary">
                <X size={20} />
              </RadixDialog.Close>
            )}
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t border-border shrink-0">{footer}</div>
        )}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  </RadixDialog.Root>
)
```

### 12.4 Usage Examples

```typescript
<Drawer open={showFilters} onOpenChange={setShowFilters} side="right" size="md" title="Filter Products">
  <FilterCategoryList />
  <footer>
    <Button variant="primary" fullWidth onClick={applyFilters}>Apply Filters</Button>
  </footer>
</Drawer>
```

---

## 13. Tooltip

### 13.1 Purpose

Tooltips provide supplementary information on hover or focus — explaining icon buttons, showing full text of truncated content, describing form field expectations, and providing contextual help.

### 13.2 Props API

```typescript
interface TooltipProps {
  content: React.ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
  delayDuration?: number
  skipDelayDuration?: number
  maxWidth?: number
  rich?: boolean
  children: React.ReactNode
}
```

### 13.3 Implementation (Radix UI)

```typescript
<TooltipProvider delayDuration={300} skipDelayDuration={100}>
  <RadixTooltip.Root>
    <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
    <RadixTooltip.Portal>
      <RadixTooltip.Content
        side={side}
        sideOffset={6}
        className={cn(
          'z-50 rounded-lg px-3 py-2 text-xs leading-relaxed',
          'bg-gray-900 text-white shadow-md',
          'data-[state=delayed-open]:animate-in data-[state=closed]:animate-out',
          'data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95',
          'data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
          'duration-100',
          rich && 'prose prose-invert prose-xs max-w-none',
        )}
        style={{ maxWidth }}
      >
        {content}
        <RadixTooltip.Arrow className="fill-gray-900" />
      </RadixTooltip.Content>
    </RadixTooltip.Portal>
  </RadixTooltip.Root>
</TooltipProvider>
```

### 13.4 Usage Examples

```typescript
// Simple tooltip
<Tooltip content="Download as CSV" side="bottom">
  <Button variant="ghost" iconOnly aria-label="Download CSV"><Download size={16} /></Button>
</Tooltip>

// Rich content tooltip
<Tooltip content={<div><p className="font-medium">Includes:</p><ul><li>Gift wrapping</li><li>Free shipping</li></ul></div>} rich maxWidth={280}>
  <Info size={16} />
</Tooltip>
```

---

## 14. Toast / Notification

### 14.1 Purpose

Toasts provide non-blocking feedback about operations — success confirmations (program created, gift ordered), error alerts (payment failed), informational messages (recipient imported), and warnings (low budget).

### 14.2 Props API

```typescript
interface Toast {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  description?: string
  duration?: number
  action?: { label: string; onClick: () => void }
  dismissible?: boolean
}

interface ToastState {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
}
```

### 14.3 Implementation

Toasts are managed via a React context provider. Each toast item renders with `role="alert"`, auto-dismisses after 5 seconds, supports action buttons, and stacks with a maximum of 5 visible.

```typescript
// Toast item with success icon, title, description, action, and close
const toastIcons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
}

const ToastItem = ({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) => {
  const Icon = toastIcons[toast.type]
  useEffect(() => {
    if (toast.duration === 0) return
    const timer = setTimeout(onDismiss, toast.duration || 5000)
    return () => clearTimeout(timer)
  }, [toast.id, toast.duration, onDismiss])

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-3 p-4 rounded-lg shadow-lg border-l-4',
        toast.type === 'success' && 'border-success bg-success-bg',
        toast.type === 'error' && 'border-error bg-error-bg',
        toast.type === 'warning' && 'border-warning bg-warning-bg',
        toast.type === 'info' && 'border-info bg-info-bg',
        'animate-in slide-in-from-right fade-in duration-300',
      )}
    >
      <Icon className="h-5 w-5 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary">{toast.title}</p>
        {toast.description && <p className="text-xs text-text-secondary mt-0.5">{toast.description}</p>}
      </div>
      {toast.action && (
        <button onClick={toast.action.onClick} className="shrink-0 text-sm font-medium text-brand-600 hover:text-brand-700">{toast.action.label}</button>
      )}
      {toast.dismissible !== false && (
        <button onClick={onDismiss} className="shrink-0 text-text-tertiary hover:text-text-primary" aria-label="Dismiss"><X size={16} /></button>
      )}
    </div>
  )
}
```

### 14.4 Usage Examples

```typescript
// Success
addToast({ type: 'success', title: 'Program created', description: 'Diwali 2026 is ready to launch.' })

// Error with action
addToast({ type: 'error', title: 'Payment failed', description: 'Could not process payment.', action: { label: 'Retry', onClick: retryPayment }, duration: 0 })
```

---

## 15. Accordion

### 15.1 Purpose

Accordions organize content into collapsible sections — FAQ pages, product specifications, program settings panels, filter groups, and collapsed order details.

### 15.2 Props API

```typescript
interface AccordionItem {
  value: string
  title: string
  content: React.ReactNode
  disabled?: boolean
}

interface AccordionProps {
  items: AccordionItem[]
  type?: 'single' | 'multiple'
  defaultValue?: string | string[]
  value?: string | string[]
  onValueChange?: (value: string | string[]) => void
  iconPosition?: 'left' | 'right'
  variant?: 'default' | 'bordered' | 'ghost'
}
```

### 15.3 Implementation (Radix UI)

```typescript
const Accordion = ({ items, type = 'single', iconPosition = 'right', variant = 'default' }: AccordionProps) => {
  return (
    <RadixAccordion.Root type={type} className={cn(variant === 'bordered' && 'divide-y divide-border border border-border rounded-lg')} collapsible={type === 'single'}>
      {items.map(item => (
        <RadixAccordion.Item key={item.value} value={item.value} disabled={item.disabled}>
          <RadixAccordion.Header>
            <RadixAccordion.Trigger className={cn(
              'group flex w-full items-center gap-3 py-4 px-4 text-left text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset data-[disabled]:opacity-50',
              variant === 'ghost' && 'px-0',
            )}>
              {iconPosition === 'left' && <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180" />}
              <span className="flex-1">{item.title}</span>
              {iconPosition === 'right' && <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180" />}
            </RadixAccordion.Trigger>
          </RadixAccordion.Header>
          <RadixAccordion.Content className="overflow-hidden data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up">
            <div className={cn('pb-4 px-4 text-sm text-text-secondary', variant === 'ghost' && 'px-0')}>{item.content}</div>
          </RadixAccordion.Content>
        </RadixAccordion.Item>
      ))}
    </RadixAccordion.Root>
  )
}
```

### 15.4 Animation Keyframes

```css
@keyframes accordion-down {
  from { height: 0; }
  to { height: var(--radix-accordion-content-height); }
}
@keyframes accordion-up {
  from { height: var(--radix-accordion-content-height); }
  to { height: 0; }
}
```

### 15.5 Usage Example

```typescript
<Accordion
  type="single"
  iconPosition="right"
  items={[
    { value: 'faq1', title: 'How does billing work?', content: <p>Billing is monthly based on active programs...</p> },
    { value: 'faq2', title: 'Can I change the delivery address?', content: <p>Yes, you can update addresses until the order is dispatched.</p> },
  ]}
/>
```

---

## 16. Tabs

### 16.1 Purpose

Tabs organize content into switchable panels — product categories, order status views, program analytics sections, settings pages, and recipient list views.

### 16.2 Props API

```typescript
interface Tab {
  value: string
  label: string
  icon?: React.ReactNode
  badge?: string | number
  disabled?: boolean
  content: React.ReactNode
}

interface TabsProps {
  tabs: Tab[]
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
  variant?: 'underline' | 'pills' | 'icons'
  orientation?: 'horizontal' | 'vertical'
  lazy?: boolean
}
```

### 16.3 Implementation (Radix UI)

Uses `@radix-ui/react-tabs`. The underline variant has a bottom-border with active tab indicator. Pills variant uses a segmented-control style. Icons variant stacks icon above label.

### 16.4 Tab Variants

| Variant | Visual |
|---------|--------|
| `underline` | Bottom border, active tab gets 2px brand underline |
| `pills` | Pill background with selected tab in white + shadow |
| `icons` | Icon above label, subtle active state with color |

### 16.5 Usage Example

```typescript
<Tabs
  tabs={[
    { value: 'overview', label: 'Overview', content: <ProgramOverview /> },
    { value: 'recipients', label: 'Recipients', badge: 128, content: <RecipientList /> },
    { value: 'analytics', label: 'Analytics', content: <ProgramAnalytics /> },
  ]}
  variant="underline"
/>
```

---

## 17. Pagination

### 17.1 Purpose

Pagination breaks large data sets into navigable pages — product listings, recipient lists, order history, program catalogs. It provides page numbers, previous/next navigation, ellipsis for large sets, and an optional items-per-page selector.

### 17.2 Props API

```typescript
interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  siblingsCount?: number
  showFirstLast?: boolean
  pageSize?: number
  pageSizeOptions?: number[]
  showPageSize?: boolean
  onPageSizeChange?: (size: number) => void
  totalItems?: number
}
```

### 17.3 Implementation Highlights

- Page numbers render with ellipsis logic: `[1, ..., 4, 5, 6, ..., 20]`
- Current page is highlighted with brand fill
- Previous/Next buttons disable at boundaries
- Mobile: collapses to Previous/Next with "Page X of Y" text

### 17.4 Usage Example

```typescript
<Pagination
  currentPage={3}
  totalPages={24}
  onPageChange={setPage}
  totalItems={468}
  pageSize={20}
  pageSizeOptions={[10, 20, 50, 100]}
  showPageSize
  onPageSizeChange={setPageSize}
/>
```

---

## 18. Breadcrumb

### 18.1 Purpose

Breadcrumbs show the user's current location within the site hierarchy — allowing quick navigation to parent pages. Used on dashboard, program detail, product listings, and settings pages.

### 18.2 Props API

```typescript
interface BreadcrumbItem {
  label: string
  href?: string
  icon?: React.ReactNode
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  separator?: React.ReactNode
  collapseAfter?: number
}
```

### 18.3 Responsive Behavior

- Mobile: Collapse intermediate items into ellipsis (max 3 items)
- Desktop: Show full path
- Last item is always the current page (non-link, `aria-current="page"`)

### 18.4 Usage Example

```typescript
<Breadcrumb
  items={[
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Programs', href: '/programs' },
    { label: 'Diwali 2026' },
  ]}
/>
```

---

## 19. Avatar

### 19.1 Purpose

Avatars represent users, recipients, and brands — profile images, initials fallbacks, and online status indicators. Used in recipient lists, user menus, comment sections, and team dashboards.

### 19.2 Props API

```typescript
interface AvatarProps extends ComponentPropsWithoutRef<'span'> {
  src?: string
  alt?: string
  fallback?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  status?: 'online' | 'offline' | 'away'
  grouped?: boolean
  ringColor?: string
}

interface AvatarGroupProps {
  avatars: { src?: string; fallback: string }[]
  max?: number
  size?: AvatarProps['size']
}
```

### 19.3 Size Presets

| Size | Dimensions | Font Size |
|------|-----------|-----------|
| xs | 24×24 | 10px |
| sm | 32×32 | 12px |
| md | 40×40 | 14px |
| lg | 48×48 | 16px |
| xl | 64×64 | 18px |
| 2xl | 80×80 | 20px |

### 19.4 Status Indicator

Online/offline/away status dot positioned at bottom-right with a ring-2 in the surface color to create a clean overlap with the avatar edge.

### 19.5 Usage Examples

```typescript
// Image avatar
<Avatar src="/avatars/user.jpg" alt="Shweta Karundia" size="lg" />

// Initials fallback
<Avatar fallback="SK" size="md" status="online" />

// Avatar group
<AvatarGroup
  avatars={[
    { fallback: 'AK' },
    { fallback: 'RJ' },
    { fallback: 'PM' },
    { fallback: 'SK' },
    { fallback: 'VP' },
  ]}
  max={4}
  size="sm"
/>
```

---

## 20. Skeleton / Loading

### 20.1 Purpose

Skeletons indicate content is loading by mimicking the shape of actual content. They prevent layout shift (CLS) and reduce perceived loading time.

### 20.2 Props API

```typescript
interface SkeletonProps extends ComponentPropsWithoutRef<'div'> {
  variant?: 'text' | 'circular' | 'rectangular' | 'card' | 'table' | 'custom'
  width?: string | number
  height?: string | number
  animation?: 'pulse' | 'shimmer' | 'none'
  lines?: number
}
```

### 20.3 Animation Types

| Animation | Implementation | Use Case |
|-----------|---------------|----------|
| `pulse` | `animate-pulse` (opacity oscillation) | Simple, low-CPU option |
| `shimmer` | CSS gradient sweep animation | Rich, modern feel |
| `none` | Static gray blocks | Reduce motion preference |

### 20.4 Variants

```typescript
// Text skeleton — multiple lines with last line shorter
{lines > 1 && (
  <>
    {Array.from({ length: lines - 1 }).map((_, i) => <div key={i} className="h-4 w-full mb-2 rounded bg-gray-200" />)}
    <div className="h-4 w-3/5 rounded bg-gray-200" />
  </>
)}

// Card skeleton — full card shape
<Skeleton variant="card" cardType="product" />

// Table skeleton — rows + columns
<Skeleton variant="table" rows={5} cols={4} />
```

### 20.5 Accessibility

- `role="status"` with `aria-label="Loading"`
- Respects `prefers-reduced-motion` by disabling animation
- Content is `aria-hidden` to avoid confusion

### 20.6 Usage Examples

```typescript
// Text skeleton (3 lines)
<Skeleton variant="text" lines={3} />

// Card skeleton matching product card dimensions
<Skeleton variant="card" cardType="product" />

// Custom rectangular skeleton
<Skeleton variant="rectangular" width="100%" height={200} />
```

---

## 21. Progress Bar

### 21.1 Purpose

Progress bars show completion status — program budget utilization, order fulfillment progress, onboarding completion, file upload progress, and subscription usage.

### 21.2 Props API

```typescript
interface ProgressBarProps extends ComponentPropsWithoutRef<'div'> {
  value?: number
  indeterminate?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'brand' | 'success' | 'warning' | 'error' | 'gradient'
  showLabel?: boolean
  labelPosition?: 'inside' | 'outside' | 'tooltip'
  animated?: boolean
}
```

### 21.3 Implementation (Radix UI)

Uses `@radix-ui/react-progress`. The indicator animates width transitions for smooth value changes.

### 21.4 Usage Example

```typescript
// Budget utilization
<ProgressBar value={65} variant="brand" showLabel size="md" />

// Upload progress
<ProgressBar value={uploadProgress} variant="gradient" size="sm" animated />

// Indeterminate (processing state)
<ProgressBar indeterminate variant="brand" size="sm" />
```

---

## 22. Stepper

### 22.1 Purpose

Steppers visualize progress through multi-step processes — program creation wizard, order checkout, gift customization flow, and onboarding.

### 22.2 Props API

```typescript
interface Step {
  id: string
  label: string
  description?: string
  icon?: React.ReactNode
  href?: string
}

interface StepperProps {
  steps: Step[]
  currentStep: string
  onStepClick?: (stepId: string) => void
  orientation?: 'horizontal' | 'vertical'
  showCheckmark?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'numbered' | 'icons'
}
```

### 22.3 Step States

| State | Visual |
|-------|--------|
| **Completed** | Green circle with checkmark, connector line turns green |
| **Current** | Brand-500 circle with ring-4 highlight, bold label |
| **Upcoming** | Gray circle, muted text, gray connector |
| **Clickable** | Cursor pointer on completed/current steps |

### 22.4 Usage Example

```typescript
<Stepper
  currentStep="recipients"
  onStepClick={navigateToStep}
  orientation="horizontal"
  steps={[
    { id: 'details', label: 'Program Details', description: 'Name, budget, dates' },
    { id: 'products', label: 'Select Products', description: 'Choose gifts' },
    { id: 'recipients', label: 'Add Recipients', description: 'Upload or add manually' },
    { id: 'review', label: 'Review & Launch', description: 'Confirm and send' },
  ]}
/>
```

---

## 23. Table / Data Grid

### 23.1 Purpose

Tables display structured data — recipient lists, order history, program analytics, product inventory, transaction logs. The data grid must handle sorting, searching, pagination, and responsive display with an optional card view on mobile.

### 23.2 Props API

```typescript
interface Column<T> {
  key: string
  header: string
  sortable?: boolean
  cell?: (item: T) => React.ReactNode
  width?: string | number
  hideOnMobile?: boolean
  align?: 'left' | 'center' | 'right'
}

interface DataGridProps<T> {
  data: T[]
  columns: Column<T>[]
  keyExtractor: (item: T) => string
  sortConfig?: { key: string; direction: 'asc' | 'desc' }
  onSort?: (key: string) => void
  onRowClick?: (item: T) => void
  renderActions?: (item: T) => React.ReactNode
  loading?: boolean
  empty?: { title: string; description?: string; action?: React.ReactNode }
  pagination?: { currentPage: number; totalPages: number; onPageChange: (page: number) => void; totalItems?: number }
  cardViewOnMobile?: boolean
}
```

### 23.3 Column Types with Renderers

```typescript
// Pre-built cell renderers for common data types
const CellRenderers = {
  status: (status: string) => <Badge variant={statusMap[status]}>{status}</Badge>,
  date: (date: string) => <span className="text-text-secondary">{formatDate(date)}</span>,
  amount: (amount: number) => <span className="font-medium">₹{amount.toLocaleString()}</span>,
  name: (name: string, email: string) => (
    <div className="flex items-center gap-3">
      <Avatar fallback={getInitials(name)} size="sm" />
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="text-xs text-text-tertiary">{email}</p>
      </div>
    </div>
  ),
}
```

### 23.4 Responsive Strategy

| Screen | Display Mode |
|--------|-------------|
| `< 768px` | Card view (key-value pairs per record) |
| `>= 768px` | Traditional table with horizontal scroll |

### 23.5 Mobile Card View

Each table row renders as a card with label-value pairs. Columns marked `hideOnMobile` are excluded. Action buttons appear at the bottom.

### 23.6 Usage Example

```typescript
<DataGrid
  data={recipients}
  columns={[
    { key: 'name', header: 'Recipient', cell: (r) => CellRenderers.name(r.name, r.email), sortable: true },
    { key: 'company', header: 'Company', hideOnMobile: true },
    { key: 'city', header: 'City', hideOnMobile: true },
    { key: 'status', header: 'Status', cell: (r) => CellRenderers.status(r.status) },
    { key: 'budget', header: 'Gift Value', cell: (r) => CellRenderers.amount(r.budget), align: 'right' },
  ]}
  keyExtractor={(r) => r.id}
  sortConfig={{ key: 'name', direction: 'asc' }}
  onSort={handleSort}
  onRowClick={viewRecipient}
  renderActions={(r) => (
    <div className="flex gap-1">
      <Button variant="ghost" iconOnly aria-label="Edit"><Pencil size={14} /></Button>
      <Button variant="ghost" iconOnly aria-label="Delete"><Trash2 size={14} /></Button>
    </div>
  )}
  pagination={{ currentPage: 1, totalPages: 5, onPageChange: setPage, totalItems: 94 }}
  empty={{ title: 'No recipients found', description: 'Add recipients to this program to get started.' }}
/>
```

---

## 24. Search

### 24.1 Purpose

Search enables users to find products, programs, recipients, and orders quickly. The search component adapts to context — header search for global lookup (🔍 + / shortcut), full-page for product discovery (centered, large), and inline for filtering lists (compact).

### 24.2 Props API

```typescript
interface SearchProps {
  variant?: 'header' | 'fullpage' | 'inline'
  value: string
  onChange: (value: string) => void
  onSubmit?: (value: string) => void
  placeholder?: string
  suggestions?: { label: string; value: string; category?: string; icon?: React.ReactNode }[]
  recentSearches?: string[]
  loading?: boolean
  clearable?: boolean
  autoFocus?: boolean
  shortcut?: string
  onSuggestionSelect?: (value: string) => void
}
```

### 24.3 Variant Comparison

| Variant | Height | Font | Context |
|---------|--------|------|---------|
| `header` | 36px | text-sm | Slim, fits in nav bar |
| `inline` | 40px | text-sm | Filter/search within a page section |
| `fullpage` | 56px | text-lg | Empty state search, product discovery |

### 24.4 Autocomplete Dropdown

- Recent searches shown with clock icon
- Suggestions grouped by category
- Keyboard navigation (Arrow keys + Enter)
- Escape closes without selecting

### 24.5 Keyboard Shortcut

Press `/` from any page to focus the header search. Implemented via:

```typescript
useEffect(() => {
  const handler = (e: KeyboardEvent) => {
    if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
      e.preventDefault()
      searchRef.current?.focus()
    }
  }
  document.addEventListener('keydown', handler)
  return () => document.removeEventListener('keydown', handler)
}, [])
```

### 24.6 Usage Example

```typescript
// Header search
<Search variant="header" placeholder="Search..." shortcut="/" value={query} onChange={setQuery} onSubmit={handleSearch} />

// Full page search
<Search variant="fullpage" placeholder="Search products..." suggestions={productSuggestions} recentSearches={recentSearches} onSuggestionSelect={handleSelect} />
```

---

## 25. File Upload

### 25.1 Purpose

File upload allows users to upload images (product photos, branding assets), documents (invoices, delivery proofs), and CSV files (recipient lists for bulk import).

### 25.2 Props API

```typescript
interface FileUploadProps {
  accept?: string
  multiple?: boolean
  maxSize?: number
  maxFiles?: number
  files?: File[]
  onUpload?: (files: File[]) => void
  onRemove?: (index: number) => void
  onError?: (error: string) => void
  progress?: number[]
  dragAndDrop?: boolean
  label?: string
  hint?: string
  error?: string
  disabled?: boolean
}
```

### 25.3 Implementation Features

- **Drag and drop zone** with visual active state (border turns brand-colored)
- **Click to browse** triggers hidden file input
- **File preview** — image thumbnails for photos, file-type icon for documents
- **Size validation** — configurable max size (default 10MB)
- **Progress indication** — per-file progress bar during upload
- **Error handling** — file type mismatch, size exceeded, max files reached

### 25.4 Validation Rules

| Validation | Behavior |
|-----------|----------|
| File type | Checked against `accept` MIME types; error on mismatch |
| File size | Checked against `maxSize`; error with file name in message |
| Max files | Rejects if `files.length + incoming > maxFiles` |
| Duplicate names | Optional flag to warn on duplicate filenames |

### 25.5 Usage Example

```typescript
// Recipient list CSV upload
<FileUpload
  accept=".csv"
  maxSize={5 * 1024 * 1024}
  maxFiles={1}
  files={recipientFile}
  onUpload={handleUpload}
  onRemove={handleRemove}
  onError={handleError}
  label="Upload Recipient List"
  hint="CSV file with columns: Name, Email, Phone, Company, City"
  progress={uploadProgress}
/>

// Product images (multiple)
<FileUpload
  accept="image/*"
  multiple
  maxFiles={10}
  maxSize={10 * 1024 * 1024}
  files={productImages}
  onUpload={setProductImages}
  onRemove={removeImage}
  label="Product Images"
  hint="JPEG, PNG, WebP up to 10MB each"
/>
```

---

## 26. Rating / Stars

### 26.1 Purpose

Star ratings capture and display reviews — product ratings, vendor feedback, platform satisfaction, and recipient experience surveys.

### 26.2 Props API

```typescript
interface RatingProps {
  value: number
  interactive?: boolean
  onChange?: (value: number) => void
  maxStars?: number
  allowHalf?: boolean
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  reviewCount?: number
  compact?: boolean
}
```

### 26.3 Interactive Implementation

- **Click on left half** of star = half star (when `allowHalf` is true)
- **Click on right half** = full star
- **Hover preview** shows potential rating before click
- **Selected rating** displayed with filled amber stars
- **Unselected** displayed as gray outline stars

### 26.4 Usage Examples

```typescript
// Display-only (product page)
<Rating value={4.5} reviewCount={128} size="md" />

// Interactive (review form)
<Rating value={selectedRating} interactive allowHalf onChange={setSelectedRating} size="lg" showValue />

// Compact (search results)
<Rating value={3.8} compact />
```

---

## 27. Tag / Chip

### 27.1 Purpose

Tags represent selected filters, applied categories, recipient attributes, program labels, and feature badges. They are removable and can carry context through color variants.

### 27.2 Props API

```typescript
interface TagProps extends ComponentPropsWithoutRef<'span'> {
  variant?: 'default' | 'brand' | 'success' | 'warning' | 'error' | 'info'
  size?: 'sm' | 'md' | 'lg'
  removable?: boolean
  onRemove?: () => void
  icon?: React.ReactNode
  maxWidth?: string | number
}
```

### 27.3 Usage Example

```typescript
// Removable filter tag
<Tag variant="brand" removable onRemove={() => removeFilter('category')} size="sm">Tech & Gadgets</Tag>

// Static attribute tag
<Tag variant="success" size="sm">Verified</Tag>

// With icon
<Tag icon={<MapPin size={12} />} variant="info" size="sm">Mumbai</Tag>
```

---

## 28. Timeline

### 28.1 Purpose

Timelines visualize sequential events — order tracking (placed → packed → shipped → delivered), program lifecycle (draft → active → completed), and audit logs.

### 28.2 Props API

```typescript
interface TimelineEvent {
  id: string
  title: string
  description?: string
  timestamp: string | Date
  icon?: React.ReactNode
  status: 'completed' | 'current' | 'upcoming' | 'cancelled'
  action?: { label: string; onClick: () => void }
}

interface TimelineProps {
  events: TimelineEvent[]
  orientation?: 'vertical' | 'horizontal'
  showConnectors?: boolean
  size?: 'sm' | 'md' | 'lg'
}
```

### 28.3 Event Status Visual

| Status | Icon Circle | Connector Line |
|--------|------------|---------------|
| Completed | Green, checkmark icon | Green line |
| Current | Brand-500, ring highlight, dot icon | Green to brand gradient |
| Upcoming | Gray circle, empty center | Gray line |
| Cancelled | Red circle, X icon | Red dashed line |

### 28.4 Usage Example

```typescript
<Timeline
  orientation="vertical"
  events={[
    { id: '1', title: 'Order Placed', description: 'Gift order #1234 created', timestamp: '2026-06-01 10:30 AM', status: 'completed' },
    { id: '2', title: 'Gift Wrapped', description: 'Premium wrapping applied', timestamp: '2026-06-02 02:15 PM', status: 'completed' },
    { id: '3', title: 'Shipped', description: 'Out for delivery via Bluedart', timestamp: '2026-06-03 09:00 AM', status: 'current' },
    { id: '4', title: 'Delivered', description: 'Recipient confirmed delivery', timestamp: 'Expected Jun 5', status: 'upcoming' },
  ]}
/>
```

---

## 29. Empty State

### 29.1 Purpose

Empty states communicate that a view has no data and guide users toward the next action — empty cart, no search results, no programs, no orders, no recipients. They turn a negative moment into a productive one.

### 29.2 Props API

```typescript
interface EmptyStateProps {
  illustration?: React.ReactNode | string
  title: string
  description?: string
  action?: { label: string; onClick: () => void; variant?: 'primary' | 'secondary' }
  secondaryAction?: { label: string; onClick: () => void }
  compact?: boolean
}
```

### 29.3 Pre-Configurations

```typescript
const EmptyStates = {
  cart: {
    title: 'Your cart is empty',
    description: 'Browse our curated collection and add items to create the perfect gifting program.',
    action: { label: 'Browse Products', onClick: () => router.push('/products') },
  },
  search: {
    title: 'No results found',
    description: 'Try adjusting your search terms or filters. We have thousands of products to explore.',
  },
  programs: {
    title: 'No programs yet',
    description: 'Create your first gifting program and start spreading smiles.',
    action: { label: 'Create Program', onClick: () => router.push('/programs/new') },
  },
  orders: {
    title: 'No orders placed',
    description: 'Orders from your gifting programs will appear here once placed.',
  },
  recipients: {
    title: 'No recipients added',
    description: 'Upload a CSV or add recipients manually to build your program.',
    action: { label: 'Add Recipients', onClick: () => setShowAddModal(true) },
  },
}
```

### 29.4 Usage Example

```typescript
<EmptyState
  title="No matching products"
  description="Try different keywords or browse our categories"
  action={{ label: 'Clear Filters', onClick: clearFilters, variant: 'secondary' }}
  compact
/>
```

---

## 30. Error State

### 30.1 Purpose

Error states communicate problems to the user and provide clear recovery paths — network failures, server errors (500), permission issues (403), page-not-found (404), and empty responses.

### 30.2 Props API

```typescript
interface ErrorStateProps {
  illustration?: React.ReactNode | string
  title?: string
  message?: string
  code?: string
  onRetry?: () => void
  retryLoading?: boolean
  showSupport?: boolean
  supportContact?: string
  compact?: boolean
}
```

### 30.3 Pre-Configurations

| Code | Title | Message |
|------|-------|---------|
| 404 | Page not found | The page you're looking for doesn't exist or has been moved. |
| 403 | Access denied | You don't have permission to access this resource. Contact your admin. |
| 500 | Server error | Something went wrong on our end. Our team has been notified. |
| — | Connection lost | Please check your internet connection and try again. |
| — | No data available | We couldn't load the data. This might be a temporary issue. |

### 30.4 Usage Example

```typescript
<ErrorState
  code="404"
  title="Page not found"
  message="The page you're looking for doesn't exist or has been moved."
  onRetry={() => router.back()}
/>
```

---

## 31. Section Header

### 31.1 Purpose

Section headers introduce content areas — dashboard panels, product sections, program details, recipient lists. They provide title, optional description, and action CTAs consistently.

### 31.2 Props API

```typescript
interface SectionHeaderProps {
  title: string
  description?: string
  viewAll?: { label?: string; href?: string; onClick?: () => void }
  action?: { label: string; onClick: () => void; variant?: 'primary' | 'secondary' | 'ghost'; icon?: React.ReactNode }
  size?: 'sm' | 'md' | 'lg'
  bordered?: boolean
  badge?: React.ReactNode
}
```

### 31.3 Usage Example

```typescript
<SectionHeader
  title="Popular Categories"
  description="Curated collections for every occasion"
  viewAll={{ href: '/categories' }}
  size="lg"
/>
```

---

## 32. Stats / Metric Card

### 32.1 Purpose

Stats cards display key metrics on dashboards — total programs, active recipients, budget utilization, order fulfillment rate, and revenue. They pair a large metric with a label, trend indicator, and contextual icon.

### 32.2 Props API

```typescript
interface StatsCardProps {
  label: string
  value: string | number
  trend?: { direction: 'up' | 'down'; percentage: number }
  icon?: React.ReactNode
  iconBg?: string
  iconColor?: string
  variant?: 'default' | 'success' | 'warning' | 'error'
  onClick?: () => void
}
```

### 32.3 Usage Example

```typescript
<StatsCard
  label="Active Programs"
  value={24}
  trend={{ direction: 'up', percentage: 12 }}
  icon={<Gift size={24} />}
  iconBg="bg-brand-50"
  iconColor="text-brand-500"
/>
```

---

## 33. Recipient Card

### 33.1 Purpose

Recipient cards display individual recipient information in program management views — showing name, company, city, gift status, and actions.

### 33.2 Props API

```typescript
interface RecipientCardProps {
  recipient: {
    id: string
    name: string
    email: string
    phone?: string
    company?: string
    city?: string
    status: 'pending' | 'confirmed' | 'delivered' | 'cancelled'
    giftValue?: number
    avatar?: string
  }
  onEdit?: (id: string) => void
  onRemove?: (id: string) => void
  onResend?: (id: string) => void
}
```

### 33.3 Status Visual Mapping

| Status | Badge Variant | Icon |
|--------|-------------|------|
| pending | warning | Clock |
| confirmed | success | CheckCircle |
| delivered | success | Package |
| cancelled | error | XCircle |

### 33.4 Usage Example

```typescript
<RecipientCard
  recipient={{
    id: '1',
    name: 'Ananya Sharma',
    email: 'ananya@techcorp.com',
    company: 'TechCorp India',
    city: 'Mumbai',
    status: 'confirmed',
    giftValue: 2500,
  }}
  onEdit={handleEdit}
  onRemove={handleRemove}
  onResend={handleResend}
/>
```

---

## 34. Program Card

### 34.1 Purpose

Program cards summarize gifting programs on the dashboard — showing program name, status, recipient count, budget utilization, progress, and date range.

### 34.2 Props API

```typescript
interface ProgramCardProps {
  program: {
    id: string
    name: string
    status: 'draft' | 'active' | 'completed' | 'cancelled'
    recipientCount: number
    deliveredCount?: number
    totalBudget: number
    spentBudget: number
    startDate: string
    endDate?: string
    thumbnail?: string
  }
  onClick?: (id: string) => void
}
```

### 34.3 Status Visual Mapping

| Status | Badge Variant | Description |
|--------|-------------|-------------|
| draft | default | Not yet launched, editable |
| active | success | Live, accepting/processing orders |
| completed | info | All gifts delivered, program ended |
| cancelled | error | Terminated before completion |

### 34.4 Progress Calculation

```typescript
const budgetProgress = Math.round((program.spentBudget / program.totalBudget) * 100)
const deliveryProgress = program.recipientCount > 0
  ? Math.round((program.deliveredCount / program.recipientCount) * 100)
  : 0
```

### 34.5 Usage Example

```typescript
<ProgramCard
  program={{
    id: 'prog-1',
    name: 'Diwali Client Appreciation 2026',
    status: 'active',
    recipientCount: 128,
    deliveredCount: 84,
    totalBudget: 500000,
    spentBudget: 325000,
    startDate: '2026-10-15',
    endDate: '2026-11-05',
    thumbnail: '/programs/diwali.jpg',
  }}
  onClick={openProgramDetail}
/>
```

---

## 35. Component Testing Patterns

### 35.1 Unit Test Template (Vitest + Testing Library)

```typescript
// components/ui/Button/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { Button } from './Button'

describe('Button', () => {
  it('renders with text', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument()
  })

  it('shows loading state', () => {
    render(<Button loading>Saving</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true')
  })

  it('applies variant classes', () => {
    const { container } = render(<Button variant="danger">Delete</Button>)
    expect(container.firstChild).toHaveClass('bg-red-600')
  })

  it('handles click events', () => {
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Click</Button>)
    fireEvent.click(screen.getByRole('button'))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('does not fire when disabled', () => {
    const handleClick = vi.fn()
    render(<Button disabled onClick={handleClick}>Click</Button>)
    fireEvent.click(screen.getByRole('button'))
    expect(handleClick).not.toHaveBeenCalled()
  })
})
```

### 35.2 Accessibility Test Pattern

```typescript
import { axe, toHaveNoViolations } from 'jest-axe'
expect.extend(toHaveNoViolations)

it('has no accessibility violations', async () => {
  const { container } = render(
    <Button variant="primary" aria-label="Close dialog">
      <X />
    </Button>
  )
  const results = await axe(container)
  expect(results).toHaveNoViolations()
})
```

---

## 36. Bundle Optimization

### 36.1 Tree-Shaking Strategy

All components use named exports with barrel files:

```typescript
// components/ui/Button/index.ts
export { Button } from './Button'
export type { ButtonProps } from './Button'
```

### 36.2 Dynamic Imports

Heavy components (Modals, Drawers, File Upload) should be dynamically imported:

```typescript
import dynamic from 'next/dynamic'

const Modal = dynamic(() => import('@/components/ui/Modal').then(mod => ({ default: mod.Modal })), {
  ssr: false,
  loading: () => <Skeleton variant="rectangular" width={512} height={400} />,
})
```

### 36.3 Radix UI Bundle Size

Radix UI imports are tree-shakeable. Only import the specific primitives used:

```typescript
// Good — only imports what's needed
import * as Dialog from '@radix-ui/react-dialog'

// Avoid — importing the entire Radix bundle
import '@radix-ui/react-all'
```

---

## Document Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-07-05 | Product Team | Initial complete specification covering 34 components |

---

*This document defines every reusable UI component for the UVACAS Gifting Solution platform. Each specification includes purpose, props API, behavioral states, responsive rules, accessibility requirements, Tailwind CSS implementation approach, and animation notes to ensure consistent, high-quality implementation across the entire engineering team.*
