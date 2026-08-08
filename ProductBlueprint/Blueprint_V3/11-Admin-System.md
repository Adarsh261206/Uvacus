# Admin System V3

## UVACAS Gifting Solution — Complete Admin Panel

---

**Version:** 3.0.0
**Status:** FINAL

---

## 1. Architecture

### Separate Application
The admin panel is a separate Next.js application (`apps/admin/`) sharing the `packages/ui/` component library.

**Rationale:**
- Different auth requirements (SUPER_ADMIN only)
- Different bundle concerns (admin features shouldn't bloat client bundle)
- Different deployment (can be deployed to internal network)
- Different performance profile (admin prioritizes data density over visual polish)

### Auth
- Only `SUPER_ADMIN` and `ADMIN` roles can access
- MFA mandatory for admin accounts
- Session timeout: 15 min idle
- Impersonation: SUPER_ADMIN can impersonate any user (logged in `impersonation_logs`)

---

## 2. Dashboard

| Widget | Purpose | Refresh |
|--------|---------|---------|
| Active companies | Total + new (30 days) | Daily |
| Revenue (MRR) | Subscription + program fees | Real-time |
| Order volume | Total orders, pending, failed | Real-time |
| Top programs | By recipient count or value | Daily |
| System health | Uptime, error rate, queue depth | Real-time |
| Recent activity | Latest audit log entries | Real-time |

### Operations Dashboard (New)
Day-to-day operations view for logistics team:
- Orders pending fulfillment
- Shipments awaiting pickup
- Failed deliveries requiring resolution
- Inventory alerts (low stock, out of stock)

---

## 3. User Management

- List all users with search/filter
- Create, edit, suspend, delete users
- Role assignment (select from database-backed roles)
- View user activity log
- Impersonate user (with audit trail)
- Force logout (session invalidation)

---

## 4. Role-Based Access Control (Database-Backed)

```typescript
// Not hardcoded — managed via admin UI
interface Role {
  id: string
  name: string          // e.g., "Client Admin", "Client User", "Budget Approver"
  description: string
  permissions: string[] // e.g., ["program:create", "program:read", "order:approve"]
  isSystem: boolean     // System roles cannot be deleted
}

// Admin UI: Users → Roles → Create/Edit
// Can create custom roles with granular permission selection
```

---

## 5. Product Management (CMS)

### Product Edit Form
- Name, slug, description (rich text), base price
- Category assignment (multi-select)
- Tags (create-as-you-type)
- Variants (add/remove/edit per variant)
  - Name, SKU, price, stock, attributes (color, size, etc.)
- Media management (upload, reorder, set primary)
- SEO section (meta title, description, canonical)
- Status toggle (active/inactive)
- Audit log of all changes

### Bulk Operations
- Bulk price update (percentage or fixed amount)
- Bulk status change
- Bulk category assignment
- Bulk tag addition/removal
- CSV export/import for product data

---

## 6. Order Management

### Order List
- Search by order number, company, recipient name
- Filter by status, payment status, date range
- Columns: order number, company, items, total, status, created date
- Bulk actions: status change, refund, cancel

### Order Detail
- Customer info (company, placed by)
- Items with variant details
- Payment info (transaction ID, gateway, amount, status)
- Shipments with tracking numbers and status
- Status timeline (ordered → confirmed → packed → shipped → delivered)
- Notes (internal + visible to client)

---

## 7. Media Library (Self-Hosted)

### Overview
Self-hosted local storage with Sharp-based image processing. No third-party image service. All media served from `/uploads/` path.

### Features

- **Grid/list view** of all media assets with thumbnails
- **Upload** (drag-and-drop, multiple files, progress bar)
  - Validated server-side: type (JPEG, PNG, WebP), size (max 10MB), magic bytes
  - SHA-256 deduplication: identical files return existing record
  - Automatic WebP generation, thumbnail (150x150 crop), responsive sizes (400/800/1200)
- **Metadata editing**: alt text, caption, tags, module reassignment
- **Filter by**: module (`products`, `categories`, `blogs`, `brands`, `testimonials`, `logos`, `company`, `general`), type (image, video, document), date range, orphan status
- **Usage tracking**: "Used in 5 products, 3 blog posts, 1 brand store" (auto-refreshed by cron)
- **Duplicate detection**: SHA-256 hash shown in detail view; duplicates grouped

### Orphan Detection
- Cron job runs daily: compares filesystem against `media` table FK references
- Flags media with zero FK references as `is_orphan = TRUE`
- Admin dashboard shows orphan count with "Review & Cleanup" action
- Auto-cleanup after configurable retention period (default: 30 days)
- Manual bulk cleanup with confirmation dialog

### Storage Analytics Dashboard
```
Total Files: 12,847
Total Size:  8.4 GB
By Module:
  products:     8,201 files (5.2 GB)
  categories:    342 files (245 MB)
  blogs:       1,890 files (1.8 GB)
  brands:        112 files (45 MB)
  testimonials:  86 files (32 MB)
  logos:          24 files (8 MB)
  company:       176 files (128 MB)
  general:        16 files (12 MB)
Orphans:        312 files (156 MB) → [Review] [Cleanup]
Top 10 Largest Files → [View]
```

### Alt Text Management
- Bulk alt text editor: select multiple images, set/update alt text
- Accessibility score: percentage of media with alt text set
- Missing alt text filter: "Show only images without alt text"
- Auto-suggestion from original filename (e.g., "red-gift-hampers.jpg" → "Red gift hampers")

### Image Optimization Pipeline (Admin View)
```
Upload → Validate → SHA-256 dedup → Save original → Sharp process → DB record
                                                       ├── WebP (80% quality)
                                                       ├── Thumbnail (150x150)
                                                       └── Responsive (400, 800, 1200)
```
- Processing status shown per upload (queued → processing → complete)
- Failed processing (corrupt file) shows error with retry button

---

## 8. Settings (Platform-Level)

| Setting | Type | Description |
|---------|------|-------------|
| Default password policy | JSON | Min length, complexity, expiry |
| MFA enforcement | Toggle | Require MFA for all accounts |
| Session timeout | Number | Minutes of inactivity |
| Rate limit defaults | JSON | Per-endpoint limits |
| Email configuration | JSON | Sender name, reply-to, templates |
| Data retention | JSON | Per-entity retention periods |
| Feature flags | JSON | Per-feature enable/disable |
| Branding | JSON | Admin panel logo, login page background |
| Theme customization | JSON | Colors, fonts for admin panel |

---

## 9. Audit Log Viewer

```typescript
interface AuditLogEntry {
  id: string
  timestamp: string
  actor: { id: string; name: string; email: string }
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'IMPERSONATE'
  entity: string       // 'user', 'company', 'product', 'order', etc.
  entityId: string
  changes: {           // Only for UPDATE actions
    field: string
    oldValue: any
    newValue: any
  }
  metadata: {
    ipAddress: string
    userAgent: string
    requestId: string
  }
}
```

### Audit Log Filters
- By actor (user)
- By entity type
- By action type
- By date range
- By company
- Search by entity ID or actor name

---

## 10. Support Ticket System

- Ticket creation (by admin or client)
- Status: open, in_progress, resolved, closed
- Priority: low, medium, high, urgent
- Assignment to support team members
- Internal notes (not visible to client)
- Email notifications on status change
- SLA tracking (response time, resolution time)

---

## 11. Notification Center (Admin)

- System alerts (disk space, error rate, queue depth)
- Order alerts (failed payment, delivery exception)
- New company registration alerts
- Support ticket assignment
- Backup/export completion notifications
- Feature flag change notifications

---

## 12. Mobile Admin (Responsive)

Core operations available on mobile:
- View pending orders
- Update order status
- Approve/reject support tickets
- View system health
- Receive push notifications for critical alerts

---

## 13. Backup & Maintenance

- Database backup status (last successful, schedule)
- Manual backup trigger
- Export audit logs
- Cache purge (selective by tag)
- Reindex search
- Health check results (all services)
- Deployment history
