# Component Library V3

## UVACAS Gifting Solution — Reusable UI Components

---

**Version:** 3.0.0
**Status:** FINAL
**Distribution:** Monorepo package (`packages/ui/`)
**Base:** Radix UI primitives + Tailwind v4 styling

---

## 1. Component Architecture

### Distribution Model
Components live in `packages/ui/` as a shared package consumed by both `apps/web` and `apps/admin`. This ensures:
- Single source of truth for all UI components
- Versioned releases (semver)
- Independent testing and storybook
- Shared across frontend applications

### File Structure
```
packages/ui/
├── src/
│   ├── Button/
│   │   ├── Button.tsx
│   │   ├── Button.test.tsx
│   │   ├── Button.stories.tsx
│   │   └── index.ts
│   ├── Modal/
│   │   ├── Modal.tsx
│   │   ├── Modal.test.tsx
│   │   ├── Modal.stories.tsx
│   │   └── index.ts
│   ├── DataTable/
│   │   ├── DataTable.tsx
│   │   ├── DataTable.test.tsx
│   │   ├── DataTable.stories.tsx
│   │   ├── DataTablePagination.tsx
│   │   ├── DataTableFilters.tsx
│   │   ├── useDataTable.ts
│   │   └── index.ts
│   ├── Stepper/
│   │   ├── Stepper.tsx               // Compound component
│   │   ├── StepperStep.tsx
│   │   ├── StepperContent.tsx
│   │   ├── useStepper.ts             // Context + state
│   │   ├── Stepper.test.tsx
│   │   └── index.ts
│   ├── hooks/
│   ├── utils/
│   └── index.ts                      // Public API barrel (intentional)
├── tailwind.config.ts
├── package.json
└── tsconfig.json
```

### Component Conventions
1. **All Radix-wrapping components MUST have `'use client'`** — they rely on client-side interactivity
2. **Server-safe components** (pure CSS, no interactivity) do NOT have `'use client'`
3. **`'use client'` is never placed on page or layout components** — only on leaf interactive components
4. **Every component has:** TypeScript types, tests, stories, accessibility
5. **Compound components use React Context** for sharing state
6. **Polymorphic via `asChild`** (Radix Slot pattern) — used sparingly for Button, Card, Badge only

---

## 2. Component Inventory

### Base UI Components (14)
| Component | Radix Primitive | Client? | States |
|-----------|----------------|---------|--------|
| Button | Slot | ✅ | default, hover, active, disabled, loading, icon-only |
| Input | — | ✅ | default, focused, error, disabled, read-only |
| Select | Select | ✅ | default, open, disabled, error |
| Textarea | — | ✅ | default, focused, error |
| Checkbox | Checkbox | ✅ | unchecked, checked, indeterminate, disabled |
| Radio Group | RadioGroup | ✅ | unselected, selected, disabled |
| Toggle Group | ToggleGroup | ✅ | off, on, disabled |
| Switch | Switch | ✅ | off, on, disabled |
| Tabs | Tabs | ✅ | active, inactive, disabled |
| Modal/Dialog | Dialog | ✅ | closed, open, closing |
| Popover | Popover | ✅ | closed, open |
| DropdownMenu | DropdownMenu | ✅ | closed, open, item hover, item active |
| Tooltip | Tooltip | ✅ | hidden, visible |
| Toast | Toast | ✅ | entering, visible, exiting |

### Data Display Components (8)
| Component | Purpose | Special States |
|-----------|---------|----------------|
| DataTable | Tabular data with sorting, filtering, selection | empty, loading, error, single-row, multi-page |
| Card | Content container | default, hover, selected, loading (skeleton) |
| Badge | Status/category indicator | 4 variants (default, success, warning, danger) |
| Avatar | User/company photo | image, initials, fallback, group |
| Chip/Tag | Filter/skill indicator | default, active, removable, disabled |
| Stat | Metric display with delta | positive, negative, neutral |
| Timeline | Order/program status timeline | pending, current, completed, failed |
| Progress | Progress bar | determinate, indeterminate, multiple segments |

### Form Components (5)
| Component | Purpose |
|-----------|---------|
| FormField | Label + input + error message wrapper |
| FormSection | Group of related form fields with section heading |
| FormWizard | Multi-step form with validation per step |
| FileUpload | Drag-and-drop file upload with preview |
| RichTextEditor | Blog content, gift message templates |

### Navigation Components (5)
| Component | Purpose |
|-----------|---------|
| Sidebar | Dashboard navigation |
| TopNav | Main navigation bar |
| BottomNav | Mobile bottom navigation |
| Breadcrumbs | Page hierarchy |
| Pagination | Page navigation (offset for small, cursor for large) |

### Layout Components (4)
| Component | Purpose |
|-----------|---------|
| Container | Max-width wrapper |
| Grid | Responsive grid system |
| Stack | Vertical/horizontal flex layout with consistent spacing |
| Divider | Visual separator |

---

## 3. DataTable API Specification

The DataTable is the most critical B2B component. Full API:

```typescript
interface DataTableProps<T extends Record<string, any>> {
  // Data
  data: T[]
  total: number
  columns: ColumnDef<T>[]
  
  // Loading
  isLoading?: boolean
  loadingSkeleton?: ReactNode
  
  // Empty State
  emptyState?: {
    title: string
    description: string
    action?: { label: string; onClick: () => void }
  }
  
  // Error State
  error?: Error | null
  errorState?: {
    title: string
    description: string
    action?: { label: string; onClick: () => void }
  }
  
  // Pagination (cursor-based for large datasets)
  pagination?: {
    type: 'cursor' | 'offset'
    pageSize: number
    hasNextPage?: boolean
    hasPreviousPage?: boolean
    startCursor?: string
    endCursor?: string
    onNextPage: (cursor: string) => void
    onPreviousPage: (cursor: string) => void
  }
  
  // Sorting
  sorting?: {
    sortBy: string
    sortDirection: 'asc' | 'desc'
    onSort: (column: string, direction: 'asc' | 'desc') => void
  }
  
  // Selection
  selection?: 'none' | 'single' | 'multi'
  selectedIds?: string[]
  onSelectionChange?: (ids: string[]) => void
  
  // Row actions
  rowActions?: (row: T) => ActionItem[]
  
  // Expansion
  expandable?: {
    expandedIds: string[]
    renderExpanded: (row: T) => ReactNode
    onToggle: (id: string) => void
  }
}

interface ColumnDef<T> {
  id: string
  header: string | (() => ReactNode)
  accessorKey?: keyof T
  accessorFn?: (row: T) => any
  cell?: (info: { row: T; value: any }) => ReactNode
  sortable?: boolean
  filterable?: boolean
  width?: string
  minWidth?: string
  align?: 'left' | 'center' | 'right'
  hidden?: boolean
}
```

---

## 4. Stepper (Compound Component — Program Wizard)

```typescript
// Usage
<Stepper step={currentStep} onStepChange={setStep}>
  <Stepper.Step title="Program Details" description="Name, occasion, budget">
    <ProgramDetailsForm />
  </Stepper.Step>
  <Stepper.Step title="Recipients" description="Upload or enter recipients">
    <RecipientUpload />
  </Stepper.Step>
  <Stepper.Step title="Select Gifts" description="Choose products for recipients">
    <GiftSelection />
  </Stepper.Step>
  <Stepper.Step title="Customize" description="Branding and messaging">
    <Customization />
  </Stepper.Step>
  <Stepper.Step title="Review & Launch" description="Final review">
    <ReviewLaunch />
  </Stepper.Step>
</Stepper>
```

### Accessibility
- Step indicator announces "Step X of Y: [Step Title]" to screen readers
- Arrow keys navigate between steps
- Step buttons have `aria-current="step"` for active step
- Content regions have `role="tabpanel"` with `aria-labelledby`
- Error announcement: "Step 2 has 3 validation errors. Please fix before continuing."

---

## 5. Form Components

### FormSection
```typescript
interface FormSectionProps {
  title: string
  description?: string
  children: ReactNode
  error?: string           // Section-level error
  completed?: boolean       // Visual checkmark
  collapsible?: boolean     // For long forms
  defaultOpen?: boolean
}
```

### FormWizard
```typescript
interface FormWizardProps {
  steps: FormWizardStep[]
  currentStep: number
  onStepChange: (step: number) => void
  onSubmit: (data: any) => Promise<void>
  isSubmitting?: boolean
  children: ReactNode
}

interface FormWizardStep {
  id: string
  title: string
  description?: string
  isComplete?: boolean
  hasErrors?: boolean
}
```

---

## 6. Mobile-Specific Components

### BottomSheet (mobile Modal replacement)
- Slides up from bottom (not center overlay)
- Drag handle to dismiss
- Sheet backdrop with blur
- Animation matches iOS/Android platform conventions

### BottomNav
- 5 max tabs
- Active tab highlighted
- Badge count support
- Hidden on scroll down, show on scroll up

### SwipeActions
- Swipe left on list item → reveal actions (delete, edit)
- Swipe right for "mark as read"
- Haptic feedback on complete gesture

---

## 7. Animation & Motion Components

### FadeIn
```typescript
interface FadeInProps {
  children: ReactNode
  delay?: number        // Stagger delay (ms)
  direction?: 'up' | 'down' | 'left' | 'right' | 'none'
  duration?: number     // Animation duration (ms)
  once?: boolean         // Animate only once (default: true)
}
```

### Skeleton
```typescript
interface SkeletonProps {
  variant: 'text' | 'circular' | 'rectangular' | 'card' | 'table-row'
  width?: string | number
  height?: string | number
  count?: number         // Repeat N times
}
```

---

## 8. Empty State Components

### EmptyState
```typescript
interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description: string
  action?: {
    label: string
    onClick: () => void
    variant?: ButtonVariant
  }
  illustration?: 'no-programs' | 'no-recipients' | 'no-orders' | 'no-results'
}
```

---

## 9. Accessibility Guarantees

| Requirement | Verification | Component Coverage |
|------------|-------------|-------------------|
| Keyboard navigable | Jest + axe-core | All interactive components |
| Focus indicators visible | Playwright visual | All interactive components |
| ARIA labels on interactive elements | Jest assertion | All interactive components |
| Color contrast WCAG AA | Design token validation | All components |
| Screen reader announcements | Manual VoiceOver test | DataTable, Stepper, Toast |
| Focus trap in modals | Radix Dialog (built-in) | Modal, Drawer, BottomSheet |
| Escape key dismiss | Radix primitives | Modal, Popover, DropdownMenu |
| Reduced motion support | prefers-reduced-motion | All animations |

---

## 10. ESLint Enforcement

```javascript
// eslint.config.mjs
export default [
  {
    rules: {
      // Custom rule: no 'use client' on page/layout files
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Program > ExpressionStatement > Directive[value="use client"]',
          message: '"use client" is not allowed in page/layout files. Extract interactive components.',
        },
      ],
      // Server Components must not import Client Component modules
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [{
            group: ['**/components/ui/*'],
            message: 'UI components should not be imported in Server Components that use them directly.',
          }],
        },
      ],
    },
  },
]
```
