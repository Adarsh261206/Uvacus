# Book 11: Admin System

## Complete CMS, User Management, Orders, Programs, Analytics, and Access Control for UVACAS Corporate Gifting Platform

---

## Table of Contents

1. [Admin Dashboard](#1-admin-dashboard)
2. [User Management](#2-user-management)
3. [Company Management](#3-company-management)
4. [Product Management](#4-product-management)
5. [Order Management](#5-order-management)
6. [Program Management](#6-program-management)
7. [Content Management (CMS)](#7-content-management-cms)
8. [Notification Management](#8-notification-management)
9. [Analytics & Reporting](#9-analytics--reporting)
10. [Settings](#10-settings)
11. [Audit Logs](#11-audit-logs)
12. [Support / Ticket System](#12-support--ticket-system)
13. [Backup & Maintenance](#13-backup--maintenance)
14. [UI/UX Specifications](#14-uiux-specifications)
15. [Access Control](#15-access-control)

---

## 1. Admin Dashboard

### 1.1 Overview Widgets

The dashboard landing page displays a grid of high-level KPI cards that give the admin immediate insight into platform health.

| Widget | Description | Data Source | Refresh |
|--------|-------------|-------------|---------|
| **Total Companies** | Count of registered companies (active only) | `companies` table, `is_verified = true` | Real-time |
| **Active Programs** | Currently running gifting programs | `programs` table, `status = 'ACTIVE'` | Real-time |
| **Revenue (MTD)** | Gross revenue for current month | `payments` table, aggregated | 5-minute cache |
| **Pending Orders** | Orders awaiting processing | `orders` table, `status = 'PENDING'` | Real-time |
| **Average Order Value** | Revenue / total orders (current month) | Computed from payments + orders | 5-minute cache |
| **Recipients Served** | Unique recipients this month | `program_recipients` distinct count | 1-hour cache |
| **Subscription Revenue** | MRR from active subscriptions | `company_subscriptions` | 1-hour cache |
| **Platform Satisfaction** | Average recipient rating across programs | `program_feedback` aggregated | 1-hour cache |

Each widget shows a trend indicator (up/down arrow with percentage vs previous period), a sparkline for the last 14 days, and the current value in large type. Clicking any widget navigates to the relevant section.

### 1.2 Charts

The dashboard contains a chart panel with four primary visualizations:

**Revenue Over Time**: Line chart with daily, weekly, monthly, and yearly granularity. Supports custom date range selector. Data points show total revenue, platform fees, and product margins. Hover tooltip displays exact values and growth percentage. Toggle between cumulative and period-over-period views.

**Program Growth**: Area chart showing programs created over time, stacked by status (Draft, Active, Completed, Cancelled). Annotation support for marking campaign launches or marketing events that drove program creation spikes.

**Popular Products**: Horizontal bar chart showing top 10 products by revenue or by quantity ordered. Toggle between views. Each bar is clickable to navigate to the product detail in admin.

**Company Acquisition**: Funnel chart showing the lead-to-active-company progression: Signups → Onboarding Started → Documents Submitted → Verified → First Program Created → First Order Placed. Each stage shows count and drop-off percentage.

### 1.3 Quick Actions

A floating action bar or dedicated panel provides one-click access to frequent tasks:

| Action | Destination | Confirmation Required |
|--------|-------------|----------------------|
| Create Product | Product editor (new) | No |
| Process Order | Order list filtered to pending | No |
| Add User | User creation form | No |
| Create Program | Program creation wizard | No |
| View Reports | Analytics dashboard | No |
| Run Backup | Triggers manual DB backup | Yes (modal) |
| Clear Cache | System maintenance | Yes (modal) |

Each action button has an icon, label, and keyboard shortcut indicator (e.g., `⌘+P` for Create Product).

### 1.4 Recent Activity Feed

A scrollable vertical timeline on the right sidebar showing the last 50 actions across the platform. Each entry includes:

- Actor (user name + avatar thumbnail, linked to user detail)
- Action description (e.g., "Created order #ORD-2026-0042")
- Entity reference (linked to the affected resource)
- Timestamp (relative: "2 minutes ago", absolute on hover)
- Color-coded badge: blue for create, orange for update, red for delete, green for approval

The feed supports auto-refresh every 30 seconds. A "View All" link navigates to the full Audit Logs section.

### 1.5 System Alerts

A notification bell icon in the top navigation bar with a count badge. Clicking opens a dropdown panel of system alerts grouped by severity:

| Severity | Color | Examples | Dismissible |
|----------|-------|----------|-------------|
| **Critical** | Red | Payment gateway down, database replication lag, job queue overflow | No (must resolve) |
| **Warning** | Amber | Low stock on 5+ products, failed email delivery (3+), SSL cert expiring in 7 days | Yes |
| **Info** | Blue | New company registered, backup completed, bulk import finished | Yes |

Each alert shows:
- Icon matching the alert type
- Title and brief description
- Timestamp
- Action button ("View", "Resolve", "Acknowledge")

Alerts are generated by a background worker that runs every 5 minutes, checking thresholds defined in the settings. Critical alerts additionally trigger email notifications to all super admins.

---

## 2. User Management

### 2.1 User List

A data table at `/admin/users` displaying all platform users with the following columns:

| Column | Sortable | Filterable | Searchable |
|--------|----------|------------|------------|
| Name | Yes | No | Yes |
| Email | Yes | No | Yes |
| Role | Yes | Yes (dropdown) | No |
| Company | Yes | Yes (dropdown) | Yes |
| Status (Active/Suspended) | Yes | Yes (toggle) | No |
| Last Login | Yes | Yes (date range) | No |
| MFA Enabled | No | Yes (toggle) | No |
| Created At | Yes | Yes (date range) | No |

Row count: Default 25 per page, options for 10/25/50/100. Each row has an actions dropdown: View, Edit, Suspend, Force Logout, Impersonate, Delete.

Search is debounced (300ms) and searches across name, email, and company name. Filters are persistent across page navigation within the session.

### 2.2 User Detail

Clicking a user navigates to `/admin/users/[id]` with tabbed layout:

**Profile Tab**:
- Avatar with upload capability
- Full name, email, phone
- Role badge
- Account status indicator (Active/Suspended/Unverified)
- Created date, last login, last IP address
- Email verification status
- Two-factor authentication status with toggle

**Companies Tab**:
- Table of companies the user belongs to
- Columns: Company name, Role within company, Department, Designation, Primary contact flag
- Actions: Remove from company, Change role, Set as primary

**Permissions Tab**:
- System-wide role assignment
- Company-scoped permission overrides
- Permission matrix display showing each resource and the user's access level (No Access, Read, Write, Admin)
- Inline edit with save confirmation

**Activity Log Tab**:
- Filtered audit log showing only actions by this user
- Same columns as full audit log: Timestamp, Action, Entity, Details
- Date range filter
- Export to CSV

**Sessions Tab**:
- Active session list: Device, Browser, IP, Last active, Login time
- Force logout button per session or "Logout All Sessions"

### 2.3 Create/Edit User Form

Form fields:

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| First Name | Text input | Yes | 2-100 chars, alphabetic only |
| Last Name | Text input | Yes | 2-100 chars, alphabetic only |
| Email | Email input | Yes | Valid email, unique check on blur |
| Phone | Phone input | No | Indian mobile format (10 digits) |
| Role | Select dropdown | Yes | `UserRole` enum |
| Password | Password input | Yes (create) / No (edit) | Min 8 chars, mixed case + number |
| Confirm Password | Password input | Yes (if password set) | Must match |
| Send Welcome Email | Checkbox | No | Default: checked |

On create, if "Send Welcome Email" is checked, the system sends an email with a magic link to set password. If unchecked, the admin must provide the password directly.

On edit, password fields are hidden by default with a "Change Password" button that reveals them.

### 2.4 Role Assignment

Roles are assigned at two levels:

**System Role** (on the `users` table): `SUPER_ADMIN`, `ADMIN`, `SUPPORT`, `CONTENT_MANAGER`. This governs access to the admin panel itself.

**Company Role** (on `company_members`): `COMPANY_ADMIN`, `PROGRAM_MANAGER`, `VIEWER`. This governs what a user can do within a specific company's scope.

The admin can assign or change system roles directly. Company roles are managed from the user's Companies tab or from the Company Management section.

### 2.5 Permission Management

The permission system uses a hierarchical approach:

1. **Base role permissions**: Defined in the settings (see Section 10.8). Each system role has a default set of permissions.
2. **User overrides**: Super admins can grant or revoke specific permissions for individual users.
3. **Company-scoped permissions**: Additional restrictions within a specific company context.

The permission editor displays all resources as a matrix:
- Resources: Products, Orders, Programs, Companies, Users, Content, Settings, Reports, Support Tickets
- Permissions per resource: `create`, `read`, `view_own`, `update`, `delete`, `approve`, `export`

Permission changes are logged in the audit trail and take effect immediately (session permissions are refreshed on next request).

### 2.6 Impersonation Feature

Super admins can impersonate any user for troubleshooting purposes.

**Flow**:
1. Admin navigates to user detail or uses the quick action
2. Clicks "Impersonate" button
3. Confirmation modal appears: "You are about to log in as [User Name]. All actions will be attributed to your admin account."
4. A banner appears at the top of every page: "Impersonating [User Name] — Stop Impersonating"
5. All requests include an `X-Impersonating-User` header for audit
6. Audit logs record every action with both the original admin ID and impersonated user ID
7. Clicking "Stop Impersonating" returns the admin to their original session

Security constraints:
- Impersonation is logged in a dedicated `impersonation_logs` table
- Only users with `SUPER_ADMIN` role can impersonate
- Impersonation cannot be used to change passwords, modify admin users, or access billing details
- A daily report of all impersonation sessions is sent to the primary super admin

### 2.7 Force Logout

Available from user detail page or user list actions dropdown.

- Invalidates all active sessions for the user
- User is redirected to login page on their next request
- Reason for force logout must be provided (text field in confirmation modal)
- Entry is logged in audit log with the reason
- User is notified via email: "Your session was terminated by an administrator. Reason: [reason]"

### 2.8 Account Suspension/Activation

**Suspend**:
- Confirmation modal with required reason text field
- Optional: "Send notification to user" checkbox (default: checked)
- User is immediately logged out (all sessions invalidated)
- User cannot log in until reactivated
- Login page shows: "Your account has been suspended. Contact support for assistance."
- Suspension reason is stored in `suspension_logs`

**Activate**:
- Single-click action from the suspended user's detail page
- Optional: "Send notification to user" checkbox
- User can immediately log in

---

## 3. Company Management

### 3.1 Company List

Data table at `/admin/companies` with columns:

| Column | Sortable | Filterable | Searchable |
|--------|----------|------------|------------|
| Company Name | Yes | No | Yes |
| Industry | Yes | Yes (dropdown) | No |
| Size | Yes | Yes (dropdown) | No |
| Verification Status | Yes | Yes (toggle) | No |
| Subscription Plan | Yes | Yes (dropdown) | No |
| Account Manager | Yes | Yes (dropdown) | Yes |
| Member Count | Yes | No | No |
| Total Programs | Yes | No | No |
| Total Revenue | Yes | Yes (range) | No |
| Created At | Yes | Yes (date range) | No |

Each row shows the company logo thumbnail, name, and verification badge (green checkmark for verified, clock icon for pending, red X for rejected).

### 3.2 Company Detail

Tabbed layout at `/admin/companies/[id]`:

**Profile Tab**:
- Company logo (with upload)
- Company name, slug, website
- Industry, size, description
- Primary contact (name, email, phone)
- Registered address and billing address (editable)
- GST, PAN, MSME certificate with document preview links and verification status per document

**Members Tab**:
- Table of company members
- Columns: Name, Email, Role, Department, Designation, Status
- Actions: Remove member, Change role, Resend invitation
- "Add Member" button opens modal with email and role selection
- Shows pending invitations (sent but not accepted) with resend/cancel options

**Programs Tab**:
- Table of all programs created by this company
- Columns: Program name, Occasion, Status, Recipients, Budget, Created date
- Click navigates to program detail within admin

**Orders Tab**:
- Table of all orders placed by this company
- Columns: Order ID, Program, Items, Total, Status, Created date
- Click opens order detail modal

**Invoices Tab**:
- Table of invoices generated for this company
- Columns: Invoice number, Period, Amount, Status (Paid/Pending/Overdue), Download link
- "Generate Invoice" button for manual billing
- Invoice preview without downloading

**Brand Store Tab**:
- The company's branded storefront configuration
- Store name, slug, custom domain, logo, theme colors
- Product selection (which products are available in their store)
- Preview link: "View Brand Store"
- Store status: Active / Inactive toggle

### 3.3 Company Verification Workflow

**Statuses**: `UNVERIFIED` → `DOCUMENTS_SUBMITTED` → `UNDER_REVIEW` → `VERIFIED` | `REJECTED`

**Admin workflow**:
1. Company registers → status: `UNVERIFIED`
2. Company uploads GST, PAN, MSME → status: `DOCUMENTS_SUBMITTED`
3. Admin sees a notification in the pending reviews alert section
4. Admin opens company detail → Documents tab
5. Admin reviews each document (inline preview using Cloudinary viewer)
6. Admin clicks "Approve" or "Reject" per document
7. If all documents approved → status: `VERIFIED`
8. If any document rejected → status: `REJECTED` with reason required
9. Company is notified via email of the outcome

Verification is a prerequisite for creating programs and placing orders. Unverified companies can browse products and use the curation tool in demo mode only.

### 3.4 Subscription Management

Displayed in a dedicated Subscriptions tab within company detail:

**Current Plan**:
- Plan name (Free, Starter, Professional, Enterprise)
- Monthly/yearly price
- Billing cycle (Monthly/Annual)
- Next billing date
- Payment method on file
- Status (Active, Past Due, Canceled, Trial)

**Plan Change**:
- Dropdown to select new plan
- Proration calculation displayed before confirmation
- Immediate or next-cycle change option
- Confirmation modal with summary

**Billing History**:
- Table of past invoices with status and download links
- Payment method history
- Failed payment attempts log

### 3.5 Company Settings Override

A JSON editor or structured form allowing admins to override company-level settings:

- Minimum order value
- Maximum discount percentage
- Custom delivery instructions
- Allowed payment methods
- Approval workflow requirements (whether orders need approval)
- Custom email sender name
- API rate limits

Changes are logged with old/new values and require confirmation.

### 3.6 Documents (GST, MSME, PAN)

**Uploaded Document Display**:
- File name, type, size
- Upload date
- Verification status badge
- Thumbnail or file type icon
- Click to open full preview in a modal

**Admin Actions**:
- Download original file
- Approve (marks as verified)
- Reject (requires reason, triggers notification to company)
- Request re-upload (sends email to company with admin's note)

---

## 4. Product Management

### 4.1 Product List

Data table at `/admin/products` with columns:

| Column | Sortable | Filterable | Searchable |
|--------|----------|------------|------------|
| Image (thumbnail) | No | No | No |
| Name | Yes | No | Yes |
| SKU | Yes | No | Yes |
| Category | Yes | Yes (tree dropdown) | Yes |
| Base Price | Yes | Yes (range slider) | No |
| Stock Status | Yes | Yes (In Stock/Low/Out of Stock) | No |
| Status | Yes | Yes (Active/Draft/Archived) | No |
| Featured | No | Yes (toggle) | No |
| Customizable | No | Yes (toggle) | No |
| Approval Status | Yes | Yes (Pending/Approved/Rejected) | No |
| Created At | Yes | Yes (date range) | No |

Bulk actions: Change Status, Change Category, Delete, Export Selected.

### 4.2 Product Editor

Full-featured form at `/admin/products/new` and `/admin/products/[id]/edit` organized in sections:

**Basic Information**:
- Product name (with slug auto-generated, editable)
- Short description (max 500 chars with counter)
- Full description (rich text editor with image embedding)
- SKU (alphanumeric, unique validation)
- Brand/manufacturer text field
- Tags (multi-input with autocomplete from existing tags)

**Pricing**:
- Base price (INR)
- Compare-at price / MRP (optional)
- Cost price (internal only, not displayed to customers)
- Margin percentage (auto-calculated)
- GST slab (5%, 12%, 18%, 28%)

**Media**:
- Image gallery with drag-drop reordering
- Primary image selector (star icon on thumbnail)
- Bulk upload from media library or local files
- Alt text per image (auto-generated from product name + index)
- Image cropping: predefined aspect ratios (1:1, 4:3, 16:9)

**Variants**:
- Variant grid editor
- Each variant: Name, SKU, Price (override), Compare Price, Stock, Active toggle
- Bulk variant creation from options (e.g., Size: S/M/L, Color: Red/Blue creates 9 variants)
- Stock per variant with low-stock threshold indicator

**Customization Options**:
- Add/remove customization types: Text engraving, Color selection, Size selection, Add-on product, File upload (for logo)
- Per option: Name, Description, Additional price, Required toggle
- Options are displayed to customers in the product detail page

**Shipping**:
- Weight (grams)
- Dimensions (L × W × H in cm)
- Material (for customs/handling)
- Fragile toggle (adds extra packaging)
- Shipping category (Standard, Express, Bulky)

**SEO**:
- Meta title (preview with character count)
- Meta description (preview with character count)
- URL slug (editable, auto-generated from name)
- Open Graph image (separate from product gallery)

**Advanced**:
- Minimum order quantity
- Maximum order quantity
- Lead time (days) for customized products
- Product visibility: Visible to all / Visible to specific companies
- Featured product toggle

### 4.3 Bulk Product Import/Export

**Export**:
- Button: "Export Products" in the product list header
- Options: Export all / Export filtered / Export selected
- Format: CSV only
- Columns exported match the import template
- Background job generates the file, notification sent when ready

**Import**:
- Button: "Import Products" in the product list header
- Step 1: Download template CSV (with headers and example row)
- Step 2: Upload CSV (drag-drop zone or file picker)
- Step 3: Column mapping (auto-detects, allows manual correction)
- Step 4: Validation preview showing:
  - Rows to create (green)
  - Rows to update (blue, matched by SKU)
  - Rows with errors (red, with error message per cell)
- Step 5: Confirm import
- Background job processes the import, progress bar in job queue
- Summary notification: "X products created, Y updated, Z errors"

**CSV Template Columns**:
`name, sku, description, short_description, category, brand, base_price, compare_price, cost_price, weight, material, min_order_qty, max_order_qty, is_active, is_featured, is_customizable, tags, meta_title, meta_description, variant_name_1, variant_sku_1, variant_price_1, variant_stock_1, ...`

### 4.4 Product Categories CRUD

Tree structure at `/admin/categories`:

- Expandable/collapsible tree view
- Drag-drop to reorder and change parent
- Inline editing for name and slug
- Each category: Name, Slug, Description, Image, Parent, Sort Order, Active toggle, SEO fields
- Create sub-category button per node
- Delete with cascade confirmation (shows count of products in category)
- Category import/export via CSV

### 4.5 Collections Management

Data table at `/admin/collections`:

| Column | Sortable | Filterable |
|--------|----------|------------|
| Name | Yes | Yes |
| Slug | No | No |
| Products Count | Yes | No |
| Active | No | Yes (toggle) |
| Start/End Date | Yes | Yes (date range) |

Collection editor:
- Name, slug, description
- Cover image with upload
- Product selection: multi-select searchable dropdown or bulk paste SKUs
- Product ordering: drag-drop within collection
- Schedule: start date and optional end date for seasonal collections
- Active/inactive toggle

### 4.6 Product Approval Workflow

For products that require admin approval before appearing on the platform:

1. Product created by content manager or imported → status: `PENDING_APPROVAL`
2. Admin visits `/admin/products?filter=status:pending_approval`
3. Admin reviews product detail, images, pricing, variants
4. Actions: Approve (→ `ACTIVE`), Reject with reason (→ `DRAFT`), Request Changes (→ `CHANGES_REQUESTED`, notification sent to creator)
5. If product was edited by a non-admin after approval, it reverts to `PENDING_APPROVAL` until re-approved

### 4.7 Inventory Management

Dedicated inventory view at `/admin/inventory`:

- Data table: Product image, Name, SKU, Category, Total Stock (sum of variants), Low Stock Threshold, Status
- Color-coded stock levels: Green (>50% of threshold), Amber (25-50%), Red (<25%)
- Quick-add stock button per row (modal with variant + quantity + notes)
- Bulk stock update via CSV import
- Stock movement log: Date, Variant, Change (+/-), New Total, Reason, Admin
- Low stock threshold configurable per product (default: 10 units)

### 4.8 Low Stock Alerts

- Background worker runs every hour, checks all products
- Products with stock below threshold are flagged
- Alert generated in system alerts panel
- Email digest sent to inventory managers daily at 9 AM listing all low-stock products
- Alerts are dismissed when stock is replenished above threshold, or manually by admin

---

## 5. Order Management

### 5.1 Order List

Data table at `/admin/orders` with columns:

| Column | Sortable | Filterable | Searchable |
|--------|----------|------------|------------|
| Order ID | Yes | No | Yes |
| Company | Yes | Yes (dropdown) | Yes |
| Program | No | Yes (dropdown) | Yes |
| Items Count | No | No | No |
| Total | Yes | Yes (range) | No |
| Status | Yes | Yes (multi-select) | No |
| Payment Status | Yes | Yes (dropdown) | No |
| Shipment Status | Yes | Yes (dropdown) | No |
| Created At | Yes | Yes (date range) | No |
| Updated At | Yes | No | No |

Advanced filters panel: Status (multi-select: Pending, Confirmed, Processing, Shipped, Delivered, Cancelled, Refunded), Date range, Amount range, Payment method, Company, Program, Search (order ID, company name, recipient name).

### 5.2 Order Detail

Modal or dedicated page at `/admin/orders/[id]`:

**Header**: Order ID, Status badge (color-coded), Company name (linked), Program name (linked), Created date.

**Items Section**:
- Table: Image, Product name, SKU, Variant, Quantity, Unit price, Total price
- Customization details per item (engraving text, selected options)
- Subtotal, discount, tax, shipping, grand total

**Payments Section**:
- Payment method
- Transaction ID (linked to payment gateway)
- Amount, currency, status
- Payment timeline (authorized, captured, refunded)
- Refund history: Date, Amount, Reason, Admin

**Shipments Section**:
- Table: Tracking number, Courier, Status, Estimated delivery, Delivered date
- Tracking link (opens courier website)
- Shipment items breakdown
- Address (shipping, billing)
- Resend tracking email button

**Status History**:
- Vertical timeline showing all status transitions
- Each entry: Status, Timestamp, Admin (who changed it), Notes
- Color-coded status dots

**Actions Panel**:
- Update status dropdown (valid transitions only)
- Cancel order (with reason, confirmation modal)
- Process refund (full or partial)
- Generate invoice
- Resend order confirmation email
- Add internal note

### 5.3 Order Status Management

Valid status transitions enforced by the system:

```
PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED
  ↓          ↓           ↓
CANCELLED  CANCELLED   CANCELLED

DELIVERED → REFUND_REQUESTED → REFUNDED
DELIVERED → PARTIALLY_REFUNDED
```

Each transition may require additional data:
- `CONFIRMED`: Payment verification check
- `PROCESSING`: Warehouse assignment
- `SHIPPED`: Tracking number, courier name
- `DELIVERED`: Delivery confirmation
- `CANCELLED`: Cancellation reason (required), refund method
- `REFUNDED`: Refund amount, reason, transaction ID

### 5.4 Manual Order Creation

Admin can create orders on behalf of a company:

1. Select company (searchable dropdown)
2. Select or create program (optional)
3. Add products: Search and select, configure quantity and variants, apply customization
4. Add recipient details: Name, phone, address (or select existing recipient from program)
5. Review order summary
6. Set payment method: "Admin Created" (no payment captured, or manual payment)
7. Confirm: Order created with status `CONFIRMED`

### 5.5 Refund / Partial Refund

**Full Refund**:
- Select refund reason from dropdown (Damaged, Wrong Item, Not Delivered, Customer Request, Other)
- Enter internal notes (optional)
- System calculates refund amount (order total minus non-refundable charges)
- Confirmation modal displaying amount and impact
- Processing: Refund initiated via payment gateway, status updated to `REFUNDED`

**Partial Refund**:
- Select items to refund (checkboxes with quantities)
- Or enter custom refund amount
- Reason required
- Processing: Refund initiated, order status updated to `PARTIALLY_REFUNDED`

Refund entries are recorded in the `refunds` table with full traceability: refund ID, order ID, amount, reason, gateway response, processed by, processed at.

### 5.6 Invoice Generation and Sending

**Generate Invoice**:
- Button at order detail and invoice tabs
- Invoice includes: Invoice number (auto-generated format: `INV-2026-0001`), Company details (name, address, GST), Order details (items, quantities, prices), Tax breakdown (CGST, SGST, IGST as applicable), Total, Payment terms, Due date
- PDF generated using a server-side PDF library (Puppeteer or PDFKit)
- Invoice stored in S3 and linked to the order

**Send Invoice**:
- After generation, "Send Invoice" button sends an email with PDF attachment
- Email uses the invoice template (configurable in Notification Management)
- Can be re-sent multiple times
- Send history tracked in audit log

---

## 6. Program Management

### 6.1 Program List

Data table at `/admin/programs` with columns:

| Column | Sortable | Filterable | Searchable |
|--------|----------|------------|------------|
| Program Name | Yes | No | Yes |
| Company | Yes | Yes (dropdown) | Yes |
| Occasion | Yes | Yes (dropdown) | No |
| Type | Yes | Yes (dropdown) | No |
| Status | Yes | Yes (multi-select) | No |
| Recipients | Yes | No | No |
| Budget | Yes | Yes (range) | No |
| Created At | Yes | Yes (date range) | No |
| Start Date | Yes | Yes (date range) | No |

### 6.2 Program Detail

Tabbed layout at `/admin/programs/[id]`:

**Overview Tab**:
- Program name, description, occasion, type
- Company, contact person
- Budget: allocated, spent, remaining
- Date range (start, end, delivery by)
- Status badge and progress bar
- Key metrics: Recipients count, Gifts sent, Satisfaction rate, Orders placed

**Recipients Tab**:
- Table: Name, Email, Phone, Gift choice, Status (Pending/Shipped/Delivered), Delivered at
- Bulk operations: Upload CSV, Send reminders, Export list
- Filter by status, search by name/email

**Orders Tab**:
- Table of orders in this program
- Same columns as Order Management list
- Create new order for this program

**Timeline Tab**:
- Gantt-style view of program milestones
- Created, Recipients imported, Gifts curated, Orders placed, Shipped, Delivered, Feedback collected
- Actual vs planned dates

**Feedback Tab**:
- Aggregated satisfaction data: Average rating, rating distribution (bar chart)
- Individual recipient feedback: Rating, Comments, Gift received, Date
- Export feedback to CSV

### 6.3 Program Approval Workflow

Enterprise companies may require admin approval before a program goes live:

1. Company drafts program → status: `DRAFT`
2. Company submits for approval → status: `PENDING_APPROVAL`
3. Admin reviews program details, budget, recipient list, and product selection
4. Actions:
   - **Approve**: Status → `ACTIVE`, program goes live
   - **Reject**: Status → `DRAFT`, reason provided (required), notification sent to company
   - **Request Changes**: Status → `CHANGES_REQUESTED`, admin comments added, notification sent
5. Company revises and resubmits → back to `PENDING_APPROVAL`

### 6.4 Bulk Recipient Management

**Upload Recipients**:
- Download CSV template: `name, email, phone, address_line1, address_line2, city, state, pincode, gift_preference, notes`
- Upload CSV with validation preview
- Duplicate detection (by email within the same program)
- Error report: Rows with invalid data highlighted with specific error messages
- Confirm import: Adds recipients to the program

**Manual Add**:
- Modal form for single recipient entry
- Same fields as CSV

**Bulk Actions**:
- Select all / select page / individual checkboxes
- Actions: Send reminder email, Export selected, Remove from program, Assign gift

### 6.5 Program Cancellation

Admin can cancel an active program:

1. Navigate to program detail → Actions → Cancel Program
2. Confirmation modal with:
   - Reason for cancellation (required, text area)
   - Options for pending orders:
     - Cancel all pending orders (auto-refund if paid)
     - Fulfill existing orders then close
   - Notify company checkbox (default: checked)
3. Confirmation button: "Cancel Program"
4. Status updated to `CANCELLED`
5. Company notified via email with cancellation summary
6. All pending orders processed according to selected option

### 6.6 Template Management

Program templates allow saving and reusing program configurations:

**Template List** at `/admin/program-templates`:
- Table: Name, Occasion, Type, Products count, Last used, Created by
- Search and filter by occasion, type

**Template Editor**:
- Name and description
- Occasion and type
- Pre-selected products (from product catalog)
- Default budget range
- Customization settings
- Default messaging template
- "Save as Template" from any program detail page

**Usage**: When creating a new program, admins can select "From Template" which pre-fills the program form.

---

## 7. Content Management (CMS)

### 7.1 Blog Post Editor

Rich text editor at `/admin/blog/new` and `/admin/blog/[id]/edit`:

**Editor Features**:
- Rich text toolbar: Heading (H1-H4), Bold, Italic, Underline, Strikethrough, Blockquote, Unordered list, Ordered list, Link (with open-in-new-tab option), Image embed (from media library or upload), Video embed (YouTube/Vimeo URL), Code block, Table, Horizontal rule, Text color, Highlight, Superscript/Subscript
- Word count and read time estimator
- Auto-save every 30 seconds
- Version history (last 10 versions with restore)

**Metadata Panel** (sidebar):
- Status: Draft / Published / Scheduled
- Publish date/time picker (for scheduling)
- Featured image (from media library)
- Categories (multi-select)
- Tags (free-text, comma separated)
- Author (select from admin users)
- Excerpt (max 160 chars, for blog listing pages)

**SEO Panel** (collapsible):
- Meta title (preview with character count, target: 50-60)
- Meta description (preview with character count, target: 150-160)
- URL slug (auto-generated from title, editable)
- Open Graph title, description, image (override defaults)
- Canonical URL
- `noindex` toggle

**Blog List** at `/admin/blog`:
- Data table: Title, Author, Category, Status, Published date, Views (from analytics), Actions (Edit, Preview, Delete)
- Filters: Status, Category, Author, Date range
- Search: Title, content (full-text search)

### 7.2 Blog Categories Management

Simple CRUD at `/admin/blog/categories`:
- Table: Name, Slug, Description, Post count, Sort order, Active toggle
- Inline edit for name and sort order
- Create: Name + slug (auto-generated) + description

### 7.3 Page Editor

Static page management at `/admin/pages` for pages like About, Privacy Policy, Terms of Service, Contact, FAQ:

- Table: Page name, Slug, Last edited, Status (Published/Draft), Actions
- Editor: Same rich text editor as blog, with page-specific fields:
  - Page title (H1)
  - Content
  - Meta title
  - Meta description
  - Sections: Pages can have multiple content sections with headings
- Template selection: Blank, With sidebar, Full width, Landing page

### 7.4 Case Study Editor

Dedicated content type for case studies at `/admin/case-studies`:

- Client name, logo, industry
- Title, subtitle
- Challenge section (rich text)
- Solution section (rich text)
- Results section (rich text, with metrics)
- Key metrics: Quantitative results display (e.g., "40% increase in engagement")
- Testimonial quote from client
- Cover image, gallery images
- SEO fields
- Related case studies (manual selection)

### 7.5 Testimonial Management

Data table at `/admin/testimonials`:
- Table: Client name, Company, Designation, Rating, Content, Status, Created date
- Create/Edit form:
  - Client name, company, designation
  - Avatar (upload or URL)
  - Testimonial content (text area, max 500 chars)
  - Rating (1-5 stars)
  - Display on homepage toggle
  - Featured toggle (displayed prominently)
- Bulk actions: Approve selected, Delete selected

### 7.6 FAQ Management

**FAQ Categories** at `/admin/faq/categories`:
- Table: Category name, Sort order, Question count
- Create: Name + sort order

**FAQ Items** at `/admin/faq`:
- Table: Question, Category, Sort order, Status, Last updated
- Create/Edit:
  - Category (dropdown)
  - Question (text area)
  - Answer (rich text editor, supports links and lists)
  - Sort order (number)
  - Active toggle
- Reorder via drag-drop within category
- Search across questions and answers

### 7.7 Media Library

Grid view at `/admin/media`:

**Layout**:
- Grid of media thumbnails (default: 4 columns, responsive)
- List view toggle (table with name, dimensions, file size, uploaded date)
- Thumbnail sizes: configurable (Small/Medium/Large)
- Multi-select with checkboxes on hover
- Drag to select (click-drag to select multiple)

**Features**:
- Search by filename (debounced, 300ms)
- Filter by file type: Images, Documents, Videos, All
- Filter by folder
- Sort by: Name, Date uploaded (newest/oldest), File size, Dimensions
- Pagination: 50 items per page

**Upload**:
- Drag-drop zone (full-page overlay on drag)
- File picker: Click to browse, or paste from clipboard
- Supported formats: Images (JPEG, PNG, WebP, AVIF, SVG, GIF), Documents (PDF), Videos (MP4)
- Max file size: 10MB (images), 50MB (videos), configurable in settings
- Multi-file upload with progress bar per file
- Auto-compression and WebP conversion on upload
- Duplicate filename detection (auto-rename with suffix)

**Folder Organization**:
- Sidebar folder tree (expandable/collapsible)
- Default folders: Blog, Products, Case Studies, Brand Assets, Miscellaneous
- Create/rename/delete folders
- Move files between folders (drag-drop onto folder or bulk move action)

**Image Cropping & Editing**:
- Open image editor modal from thumbnail context menu
- Crop: Freeform or preset aspect ratios (1:1, 4:3, 16:9, 3:2)
- Resize: Enter exact width/height
- Rotate: 90° left/right
- Flip: Horizontal/vertical
- Filters: None, Grayscale, Sepia, Contrast boost
- Adjust: Brightness, contrast, saturation sliders
- Cancel/Apply/Save as new copy

**File Detail Modal**:
- Preview (large image, or PDF embed, or video player)
- File name (editable)
- File info: Dimensions, File size, Format, Uploaded by, Uploaded date
- URL (copy to clipboard button)
- Alt text (editable)
- Usage info: "Used in X products, Y blog posts" (linked)
- Replace file (upload new version, preserves URL)
- Download button
- Delete button (with confirmation, warns if file is in use)

---

## 8. Notification Management

### 8.1 Email Template Editor

Template list at `/admin/notifications/templates`:

- Table: Template name, Subject, Trigger event, Last edited, Actions
- Built-in templates: Welcome Email, Order Confirmation, Shipment Notification, Delivery Confirmation, Program Approval Request, Password Reset, Invoice, Suspension Notice, Subscription Renewal, Feedback Request

**Editor**:
- Template name (internal only)
- Subject line (with variable support: `{{company_name}}`, `{{order_id}}`, `{{recipient_name}}`, etc.)
- Preview text (for email clients that show snippet)
- Body content (rich text editor with variable insertion dropdown)
- HTML source editor toggle
- Plain text fallback (auto-generated from HTML or manually editable)
- Send test email button (to admin's email)
- Save as draft / Publish

**Variable Reference** (shown in sidebar of editor):
- `{{company_name}}` — Company name
- `{{user_name}}` — User's full name
- `{{user_email}}` — User's email
- `{{order_id}}` — Order reference
- `{{order_status}}` — Current order status
- `{{tracking_url}}` — Shipment tracking link
- `{{program_name}}` — Program name
- `{{recipient_name}}` — Gift recipient name
- `{{invoice_url}}` — Invoice download link
- `{{login_url}}` — Platform login URL
- `{{support_email}}` — Support email from settings
- `{{year}}` — Current year

### 8.2 Notification Triggers Configuration

At `/admin/notifications/triggers`:

Data table of all notification events with enable/disable toggles:

| Trigger | Default | Channels |
|---------|---------|----------|
| Order Confirmed | Enabled | Email, SMS |
| Order Shipped | Enabled | Email, SMS |
| Order Delivered | Enabled | Email |
| Payment Failed | Enabled | Email |
| Subscription Expiring | Enabled | Email |
| Program Approved | Enabled | Email |
| Company Verified | Enabled | Email |
| New Company Registered | Enabled | Email (internal) |
| Low Stock Alert | Enabled | Email (internal) |
| Weekly Report | Disabled | Email |

Each trigger can be configured:
- Enable/disable toggle
- Channel selection (Email, SMS, In-app notification)
- Delay (e.g., send reminder 3 days before subscription expiry)
- Template selection per channel
- Recipients list (for internal alerts: specific admin emails or role-based)

### 8.3 Send Test Email

From any email template editor:
- Button: "Send Test Email"
- Modal: Recipient email (pre-filled with admin's email), optional test variables override (`{{company_name}}`: "Test Company")
- Sends the email using the selected template and configured SMTP
- Success/failure toast notification

### 8.4 Notification History

At `/admin/notifications/history`:

Data table with columns:
- Timestamp
- Recipient email/phone
- Template name
- Channel (Email/SMS)
- Status (Sent, Failed, Bounced, Opened, Clicked)
- Error message (if failed)
- Resend button (for failed notifications)

Filters: Template, Status, Channel, Date range, Recipient (search).
Retention: 90 days, auto-purge.

---

## 9. Analytics & Reporting

### 9.1 Revenue Dashboard

At `/admin/analytics/revenue`:

**KPI Row**:
- Total Revenue (period), Revenue Growth (% vs previous period), Average Order Value, Number of Orders, Refund Rate

**Charts**:
- Revenue Trend: Line chart with daily/weekly/monthly granularity. Date range selector (7d, 30d, 90d, 1y, Custom). Toggle between gross/net revenue. Overlay with order count.
- Revenue by Source: Pie/donut chart showing split: Product Sales, Subscription Fees, Customization Fees, Shipping Charges.
- Revenue by Company: Horizontal bar chart of top 10 companies by revenue.
- Revenue by Product Category: Stacked bar chart of revenue per category over time.
- Payment Method Split: Pie chart of payment methods used.

**Data Table**: Revenue breakdown with columns: Date, Orders, Gross Revenue, Discounts, Net Revenue, Refunds, Platform Fees.

### 9.2 Program Metrics

At `/admin/analytics/programs`:

**KPI Row**: Programs created, Active programs, Completed programs, Total recipients, Average program size, Average satisfaction rating.

**Charts**:
- Programs Trend: Area chart of programs created over time.
- Recipients Served: Bar chart of recipients per month.
- Satisfaction Trend: Line chart of average rating over time.
- Program by Occasion: Pie chart of program distribution by occasion type.
- Program by Type: Pie chart of single-recipient vs multi-recipient programs.

**Data Table**: Program performance table with columns: Program name, Company, Recipients, Orders, Total spend, Avg rating, Status, Created date.

### 9.3 Product Analytics

At `/admin/analytics/products`:

**KPI Row**: Total products, Active products, Products with low stock, Total units sold (period), Top seller name and revenue.

**Charts**:
- Top 10 Products by Revenue: Horizontal bar chart.
- Top 10 Products by Quantity: Horizontal bar chart.
- Category Performance: Bar chart showing revenue and units per category.
- Product Growth: Line chart of active products over time.
- Price Distribution: Histogram of products by price range.

**Data Table**: Product performance with columns: Product name, SKU, Category, Units sold, Revenue, Avg rating, Current stock, Status.

### 9.4 User Analytics

At `/admin/analytics/users`:

**KPI Row**: Total users, Active users (last 30 days), New users (period), Companies created, User growth %.

**Charts**:
- User Signups: Line chart of new registrations over time.
- Active Users: Line chart of monthly/weekly active users.
- User Role Distribution: Pie chart of users by role.
- User Churn: Line chart of users who haven't logged in for 90+ days.
- Company Acquisition: Funnel showing signup → verification → first order.

**Data Table**: User activity with columns: User, Email, Role, Last login, Programs created, Orders placed, Account age.

### 9.5 Export to CSV/PDF

Every analytics dashboard has an "Export" button in the header:

**Export Options**:
- Format: CSV / PDF
- Scope: Current view (filtered data) / All data (respecting date range)
- Include charts in PDF: Yes / No
- Schedule: Export once / Set up recurring delivery

**CSV Export**: Generated server-side, URL returned, download triggered. File named: `uvacas-{report-type}-{date-range}.csv`.

**PDF Export**: Generated using Puppeteer, includes all visible charts (rendered as images), data tables, and KPI cards. Formatted with UVACAS branding (logo, colors, footer). File named: `uvacas-{report-type}-{date-range}.pdf`.

### 9.6 Scheduled Report Delivery

At `/admin/analytics/schedules`:

- Table: Report name, Report type, Frequency (Daily/Weekly/Monthly), Format (CSV/PDF), Recipients, Last sent, Next send
- Create schedule:
  - Select report type (Revenue / Program / Product / User / Custom)
  - Select frequency and day/time
  - Select format
  - Enter recipient email addresses (comma separated, validated)
  - Optional: Subject line override
  - Optional: Message body (appears above report in email)
- Edit/Delete/Pause schedule
- Background job (cron) generates and emails reports on schedule

---

## 10. Settings

### 10.1 Site Settings

At `/admin/settings/general`:

| Field | Type | Description |
|-------|------|-------------|
| Site Name | Text | "UVACAS Gifting Solution" |
| Site Tagline | Text | "Premium Corporate Gifting" |
| Site Description | Textarea | SEO meta description for homepage |
| Logo | Image upload | PNG/SVG, max 2MB, auto-resize to 200x60px |
| Favicon | Image upload | ICO or PNG, 32x32 and 16x16 auto-generated |
| Social Links | Group | Facebook, Instagram, LinkedIn, Twitter, YouTube URLs |
| Contact Email | Email | Public contact email |
| Contact Phone | Phone | Public contact number |
| Address | Textarea | Registered business address |
| Copyright Text | Text | Footer copyright, supports `{{year}}` |

### 10.2 Theme Customization

At `/admin/settings/theme`:

- **Primary Color**: Color picker with hex input, affects buttons, links, headers, active states
- **Secondary Color**: Color picker, affects badges, secondary buttons, highlights
- **Accent Color**: Color picker, affects hover states, selected items
- **Font Family**: Dropdown (Inter, Plus Jakarta Sans, DM Sans, custom Google Fonts URL)
- **Border Radius**: Slider from 0 to 24px, affects cards, buttons, inputs
- **Button Style**: Pill / Rounded / Square

A live preview panel on the right updates in real-time as settings change, showing a sample page with the applied theme.

### 10.3 Email Configuration

At `/admin/settings/email`:

**SMTP Settings**:
| Field | Type | Description |
|-------|------|-------------|
| Provider | Dropdown | Resend, SendGrid, SMTP Custom |
| Host | Text | SMTP host (if custom) |
| Port | Number | SMTP port (587, 465, 25) |
| Username | Text | SMTP username |
| Password | Password | SMTP password (masked, update to change) |
| Encryption | Dropdown | TLS / SSL / None |
| From Name | Text | Sender name |
| From Email | Email | Sender email address |
| Reply-To | Email | Reply-to address |

**Test Connection Button**: Sends a test email to the admin's email. Shows success/failure with error details.

**Sending Limits**:
- Daily limit display (based on provider)
- Current usage (emails sent today)
- Throttle settings (max emails per minute)

### 10.4 Payment Gateway Configuration

At `/admin/settings/payment`:

**Active Gateway**: Razorpay / Stripe / Both / Test Mode
(Radio selection, only one primary at a time, can enable both for fallback)

**Razorpay Settings**:
- Key ID (text, masked)
- Key Secret (password, masked, update to change)
- Webhook Secret (auto-generated, displayed once, can regenerate)
- Webhook URL (read-only, copy button): `https://api.uvacas.com/webhooks/razorpay`

**Stripe Settings**:
- Publishable Key (text, masked)
- Secret Key (password, masked, update to change)
- Webhook Secret (auto-generated)
- Webhook URL: `https://api.uvacas.com/webhooks/stripe`

**Test Mode**: Toggle to enable test gateway. In test mode, all payments use Razorpay test keys / Stripe test mode.

**Currency Settings**:
- Base currency: INR (read-only for MVP, multi-currency for future)
- Currency symbol position: Before / After amount
- Decimal places: 0 / 2

### 10.5 Logistics Provider Configuration

At `/admin/settings/logistics`:

**Active Providers**: Delhivery, Shiprocket, Shadowfax, XpressBees, Custom API

Per provider:
- API Key (password, masked)
- API Secret (password, masked)
- Webhook URL (read-only)
- Account ID / User ID (text)
- Pickup address (select from company addresses)
- Enable/disable toggle
- Priority order (drag-drop to set primary and fallback providers)

**Rate Calculation**: Auto-calculate shipping rates based on weight, dimensions, and pincode. Configure rate markups (percentage or flat fee added to carrier rates).

### 10.6 Integration Settings

At `/admin/settings/integrations`:

**HRIS Integrations**:
- BambooHR: API key, Subdomain
- Keka: API key, Client ID
- Zoho People: API key, Organization ID
- Custom: Webhook URL, API endpoint

**CRM Integrations**:
- Salesforce: Client ID, Client Secret, Instance URL
- HubSpot: API key, Portal ID
- Zoho CRM: API key, Client ID

**Slack Integration**:
- Webhook URL for notifications
- Channel mapping: Order alerts → #orders, Support tickets → #support, System alerts → #tech-alerts

**Webhook Management**:
- Table: Endpoint name, URL, Events subscribed, Secret, Status
- Create webhook: Name, URL, Secret, Select events (checkboxes per event type)
- Test webhook: Send sample payload
- Logs: Recent delivery attempts with request/response

### 10.7 Security Settings

At `/admin/settings/security`:

**Password Policy**:
| Setting | Default | Options |
|---------|---------|---------|
| Minimum Length | 8 | 6-32 |
| Require Uppercase | Yes | Toggle |
| Require Lowercase | Yes | Toggle |
| Require Number | Yes | Toggle |
| Require Special Character | No | Toggle |
| Password Expiry | 90 days | Never / 30 / 60 / 90 / 180 days |
| Password History | 5 | Number of previous passwords to prevent reuse |

**Session Settings**:
| Setting | Default | Options |
|---------|---------|---------|
| Session Timeout | 30 minutes | 15 / 30 / 60 / 120 minutes |
| Remember Me Duration | 30 days | 7 / 14 / 30 / 90 days |
| Max Concurrent Sessions | 5 | 1-20 |
| Force Re-login on IP Change | Yes | Toggle |

**Two-Factor Authentication**:
- Enforce 2FA for all admin users: Toggle
- Enforce 2FA for all company admins: Toggle
- Allowed 2FA methods: Authenticator App (TOTP), SMS (if phone configured)
- Grace period: Days before enforcement applies to existing users

**IP Whitelisting** (see Section 15.4):
- Enable/disable toggle
- IP list (textarea, one per line)
- CIDR notation support (e.g., `103.21.244.0/22`)

**Rate Limiting**:
- Login attempts: 5 per minute per IP
- API requests: Configurable per endpoint group
- Admin panel: 100 requests per minute per user

### 10.8 SEO Settings

At `/admin/settings/seo`:

**Default Meta**:
- Default meta title template: `{{page_title}} | UVACAS Corporate Gifting`
- Default meta description
- Default OG image

**Analytics Scripts**:
- Google Analytics: Measurement ID (UA-/G- format)
- Google Tag Manager: Container ID
- Facebook Pixel: Pixel ID
- LinkedIn Insight Tag: Partner ID
- Custom scripts: Textarea for head injection and body end injection

**Verification Codes**:
- Google Search Console: Meta tag
- Bing Webmaster: Meta tag
- Pinterest: Meta tag
- Yandex: Meta tag

**Robots.txt**: Editable textarea with default content. Preview at `/robots.txt`.

**Sitemap**: "Generate Sitemap" button. Last generated timestamp. Sitemap URL: `/sitemap.xml`.

**Schema Markup**: JSON-LD editor for Organization schema (name, logo, URL, social profiles). Auto-generated for pages.

### 10.9 Role & Permissions Configuration

At `/admin/settings/roles`:

**Role List**:
Table: Role name, Users count, Actions (Edit, Duplicate, Delete)
System roles cannot be deleted, only edited.

**Role Editor** (per role):
- Role name (system roles locked)
- Description
- Permission matrix: Resources (rows) × Permissions (columns: Create, Read, Update, Delete, Approve, Export)
- Checkbox per cell
- "Select All" and "Clear All" per row and per column

**Custom Roles**:
- "Create Custom Role" button
- Name and description
- Clone from existing role option
- Full permission matrix

Permission changes take effect on next request (session cache invalidated).

---

## 11. Audit Logs

### 11.1 Complete Action History

At `/admin/audit-logs`:

Data table capturing all significant actions across the platform:

| Column | Description |
|--------|-------------|
| Timestamp | Date and time of action (with timezone) |
| Admin | User who performed the action (name + avatar, linked) |
| Action | Verb: Created, Updated, Deleted, Approved, Rejected, Suspended, etc. |
| Entity Type | The resource type: User, Company, Product, Order, Program, etc. |
| Entity ID | Reference ID (linked to resource detail) |
| Entity Name | Human-readable name of the affected resource |
| IP Address | Originating IP |
| User Agent | Browser/device info |

### 11.2 Filters

| Filter | Control Type | Behavior |
|--------|-------------|----------|
| User | Multi-select dropdown | Filter by acting admin |
| Action | Multi-select dropdown | Created, Updated, Deleted, etc. |
| Entity Type | Multi-select dropdown | User, Company, Product, etc. |
| Entity ID | Text input | Search by exact entity ID |
| Date Range | Date range picker | Start and end date |
| Search | Text input | Free text across entity name and details |

Filters are applied via URL query parameters, making filtered views shareable.

### 11.3 Log Detail

Clicking any row expands a detail panel (inline or modal) showing:

**Changes Section** (for Update actions):
- Table of changed fields: Field name, Old value, New value
- Values formatted appropriately (booleans as badges, JSON as formatted tree)
- Unchanged fields not shown

**Metadata Section**:
- Full entity ID and type
- IP address
- User agent string
- Session ID
- Request ID (correlates with backend logs)

**Related Logs**: Links to other logs involving the same entity or same admin.

### 11.4 Export Logs

- Export button in the header
- Formats: CSV, JSON
- Scope: Current filtered view (respects all active filters)
- Background generation for large exports (>10,000 rows), notification on completion
- Immediate download for smaller exports
- File naming: `uvacas-audit-logs-{date-range}-{timestamp}.csv`

---

## 12. Support / Ticket System

### 12.1 Ticket List

At `/admin/support/tickets`:

Data table with columns:

| Column | Sortable | Filterable |
|--------|----------|------------|
| Ticket ID | Yes | No |
| Subject | Yes | No |
| Company | Yes | Yes (dropdown) |
| Requester | Yes | Yes (search) |
| Category | No | Yes (dropdown) |
| Priority | Yes | Yes (dropdown) |
| Status | Yes | Yes (multi-select) |
| Assigned To | Yes | Yes (dropdown) |
| Last Updated | Yes | Yes (date range) |
| Created At | Yes | Yes (date range) |

Row coloring: Red border for Critical priority, Amber for High, default for Normal/Low.
Each row shows last message preview (trimmed to 80 chars).

### 12.2 Ticket Detail and Reply

Ticket detail view at `/admin/support/tickets/[id]`:

**Header**:
- Ticket ID and subject
- Status badge, Priority badge, Category badge
- Company (linked), Requester name and email
- Assigned agent name with change dropdown
- Created and last updated timestamps

**Message Thread**:
- Vertical chat-style layout
- Each message: Avatar, Name, Role badge, Timestamp, Message content (rich text)
- Messages from the requester on the left, from admin on the right
- Staff messages have a blue tint background
- Internal notes have a yellow background and are not visible to the requester

**Reply Box**:
- Rich text editor (bold, italic, links, lists)
- Attachments (file upload, max 5MB, image preview)
- Private note checkbox (visible to staff only)
- Quick response templates dropdown (pre-saved responses)
- Buttons: Send Reply, Send as Private Note, Change Status dropdown

**Sidebar**:
- Requester details: Email, Phone, Company, Previous tickets count (linked)
- Ticket metadata: Source (Email, Portal, API), Category, Priority, Created, Last updated
- Actions: Change Priority, Change Category, Merge with another ticket, Mark as Spam

### 12.3 Ticket Assignment

**Auto-Assignment**:
- Round-robin among available support agents in the same category
- Based on current workload (tickets per agent)
- Configurable in settings: enable/disable, max tickets per agent

**Manual Assignment**:
- Dropdown on ticket detail showing all support agents
- Current ticket count per agent shown in dropdown
- Assignment notification sent to agent (email + in-app)

**Assignment Rules**:
- Tickets can be reassigned by any admin
- Reassignment log tracked in ticket history
- Unassigned tickets highlighted in the list

### 12.4 Internal Notes

- Toggle "Private Note" in the reply box
- Note is visible only to staff users (admin and support roles)
- Requester does not see the note
- Notes have a distinct yellow background in the thread
- Notes do not trigger email notifications to the requester
- Notes can be edited or deleted by the author within 15 minutes

### 12.5 Ticket Categories and Priorities

**Categories** (configurable at `/admin/support/categories`):
| Category | Default |
|----------|---------|
| Account & Billing | Yes |
| Order Issue | Yes |
| Product Inquiry | Yes |
| Technical Support | Yes |
| Feature Request | Yes |
| Complaint | Yes |
| Other | Yes |

Admin can add, edit, reorder, and deactivate categories.

**Priorities**:
| Priority | Response SLA | Resolution SLA | Color |
|----------|-------------|----------------|-------|
| Critical | 1 hour | 4 hours | Red |
| High | 4 hours | 24 hours | Orange |
| Normal | 24 hours | 72 hours | Blue |
| Low | 48 hours | 7 days | Gray |

SLA timers run during business hours (configurable: Mon-Fri, 9 AM - 6 PM IST).
SLA breach generates alert and email notification to assigned agent and manager.

---

## 13. Backup & Maintenance

### 13.1 Database Backup Status

At `/admin/maintenance/backups`:

**Backup List**:
- Table: Backup ID, Type (Full/Incremental), Size, Status (Completed/Failed/Running), Started at, Completed at, Triggered by (Auto/Manual/Admin name), Download link
- Retention: Last 30 days of backups displayed
- Storage: S3 bucket with encryption

**Status Summary**:
- Last successful backup timestamp
- Time since last backup
- Average backup duration
- Backup size trend (last 7 backups)

### 13.2 Manual Backup Trigger

- Button: "Run Full Backup Now"
- Confirmation modal: "This will create a full database backup. The site will continue to operate normally during backup. Estimated duration: 2-5 minutes."
- Progress indicator (Running / Completed / Failed)
- Notification on completion
- Download link in backup list

### 13.3 System Health Dashboard

At `/admin/maintenance/health`:

**Service Status Cards**:
| Service | Status Indicator | Details |
|---------|-----------------|---------|
| Database | Green/Amber/Red | Connection pool usage, query latency, replication lag |
| Redis Cache | Green/Amber/Red | Memory usage, hit rate, connected clients |
| Job Queue | Green/Amber/Red | Queue size, processing rate, failed jobs count |
| Email Service | Green/Amber/Red | Send rate, bounce rate, queue depth |
| Payment Gateway | Green/Amber/Red | API response time, error rate |
| CDN / Media | Green/Amber/Red | Uptime, latency |
| Search Index | Green/Amber/Red | Index size, last synced, sync errors |

Each card shows a sparkline of the last 24 hours of the primary metric.

**System Metrics**:
- CPU usage (server average)
- Memory usage
- Disk space (with breakdown per volume)
- API response time (p50, p95, p99)
- Error rate (5xx responses per minute)
- Active WebSocket connections

### 13.4 Cache Clear

At `/admin/maintenance/cache`:

**Cache Sections** (with individual clear buttons):
| Cache | Size | Items | Last Cleared |
|-------|------|-------|-------------|
| Full Page Cache | 2.3 MB | 1,240 | 2 hours ago |
| Product Cache | 1.1 MB | 850 | 30 minutes ago |
| Category Cache | 120 KB | 45 | 1 day ago |
| Settings Cache | 45 KB | 30 | Never |
| User Session Cache | 8.5 MB | 340 | 10 minutes ago |
| API Response Cache | 3.2 MB | 2,100 | 15 minutes ago |

**Clear All** button with confirmation: "This will temporarily slow down the site while caches rebuild. Estimated recovery time: 30 seconds."

### 13.5 Re-index Search

At `/admin/maintenance/search`:

**Search Index Status**:
- Index name (products, companies, categories, blog_posts)
- Document count per index
- Last indexed timestamp
- Current indexing status (Idle / Running / Failed)

**Actions**:
- "Re-index All" — rebuilds all search indexes
- "Re-index [specific]" — per-index rebuild
- "Clear Index" — removes all documents from search (rare use)

Re-indexing runs as a background job. Progress indicator shows percentage complete. Real-time log of indexing progress in an expandable panel.

### 13.6 Job Queue Management

At `/admin/maintenance/jobs`:

**Queue Dashboard**:
| Queue | Pending | Processing | Failed | Completed (24h) | Avg Duration |
|-------|---------|------------|--------|-----------------|-------------|
| Email | 0 | 2 | 1 | 1,240 | 1.2s |
| Image Processing | 5 | 1 | 0 | 340 | 4.5s |
| PDF Generation | 0 | 0 | 0 | 45 | 12.3s |
| Data Export | 1 | 0 | 0 | 12 | 45.0s |
| Index Sync | 0 | 0 | 0 | 24 | 8.1s |

**Failed Jobs**:
- Table: Job ID, Queue, Class/Method, Error message, Failed at, Retry count
- Actions: Retry, Discard, View Payload (JSON formatted)
- Bulk retry/discard for selected jobs

**Job Detail Modal**:
- Job ID, Queue, Class
- Payload (full JSON input)
- Attempts and last error
- Backtrace (collapsible)
- Timestamps: Queued, Started, Completed, Failed

**Queue Controls**:
- Pause/Resume per queue
- Clear pending jobs per queue
- Retry all failed jobs button

---

## 14. UI/UX Specifications

### 14.1 Sidebar Navigation Layout

The admin panel uses a persistent left sidebar with the following structure:

```
┌──────────────────────────────────────────────┐
│  Logo + Platform Name                        │
│──────────────────────────────────────────────│
│  🔍 Search menus...                          │
│──────────────────────────────────────────────│
│  📊 Dashboard                                │
│  👥 Users                                    │
│  🏢 Companies                                │
│  📦 Products                                 │
│  📋 Orders                                   │
│  🎯 Programs                                 │
│  📝 Content                                  │
│  ├── Blog                                    │
│  ├── Pages                                   │
│  ├── Media Library                           │
│  ├── Case Studies                            │
│  ├── Testimonials                            │
│  └── FAQ                                     │
│  🔔 Notifications                            │
│  📈 Analytics                                │
│  ├── Revenue                                 │
│  ├── Programs                                │
│  ├── Products                                │
│  └── Users                                   │
│  🎨 Settings                                 │
│  📜 Audit Logs                               │
│  🎫 Support Tickets                          │
│  🔧 Maintenance                              │
│──────────────────────────────────────────────│
│  👤 Admin Name                               │
│     ⚙️ Profile  🚪 Logout                    │
└──────────────────────────────────────────────┘
```

**Specifications**:
- Width: 260px (collapsible to 64px icon-only mode)
- Background: `gray-900` (#111827), text: `gray-100`
- Active item: background tint with left border accent (primary color)
- Expandable sections (Content, Analytics) with chevron indicator
- Search bar at top filters visible menu items in real-time
- Collapse toggle at bottom of sidebar
- On collapse: icons only, tooltip on hover
- State persisted in localStorage

### 14.2 Data Table Pattern

Every list view follows a consistent data table pattern:

**Structure**:
```
┌────────────────────────────────────────────────────────────┐
│ 🔍 Search...  [Filter Button]  [Bulk Actions ▼]  [+ New]  │
│────────────────────────────────────────────────────────────│
│ ☐ │ Col 1 ▲ │ Col 2 │ Col 3 ▼ │ Col 4 │ Actions │         │
│───│─────────│───────│─────────│───────│─────────│         │
│ ☐ │ Value   │ Value │ Value   │ Value │ [✏️ 🗑️ 👁] │         │
│ ☐ │ Value   │ Value │ Value   │ Value │ [✏️ 🗑️ 👁] │         │
│────────────────────────────────────────────────────────────│
│ 1-25 of 1,234  [< 1 2 3 ... 50 >]  [25 per page ▼]       │
└────────────────────────────────────────────────────────────┘
```

**Behaviors**:
- Column headers clickable for sorting (cycle: asc → desc → none)
- Active sort shown with arrow icon
- Filter button opens a dropdown/panel with all applicable filters
- Checkbox column for multi-select
- Bulk actions bar appears when items are selected
- Row hover: subtle background highlight
- Row click: navigates to detail (unless clicking an action button)
- Empty state: illustration + "No [resource] found" + "Create first [resource]"
- Loading state: skeleton rows (5 rows, animated shimmer)

### 14.3 Form Patterns

**Inline Edit**: Click on a displayed value to turn it into an editable input. Enter to save, Escape to cancel. Success shows a brief green checkmark animation. Used for: status badges, sort orders, active toggles.

**Bulk Edit**: After selecting multiple items, bulk edit option in the actions bar opens a form where only the fields to be changed are filled. Fields left blank remain unchanged. Confirmation shows count of items affected.

**Wizard Form**: Multi-step forms with progress indicator (steps numbered with current highlighted). Used for: Product creation (Basic → Media → Variants → Pricing → Review), Program creation (Details → Recipients → Products → Review). Each step can be saved as draft. "Back" and "Next" buttons at bottom. Steps show completion status (green checkmark for completed steps).

**Form Validation**:
- Inline validation on blur
- Error message below the field in red
- Required fields marked with asterisk
- Submit disabled until all required fields are valid
- Submit button shows loading spinner during submission

### 14.4 Modal Patterns

**Confirm Modal**:
- Title: "Are you sure?"
- Description explaining the action and its consequences
- Primary action button (destructive actions in red)
- Cancel button
- Optional: checkbox "Don't ask again for this action"
- Backdrop click or Escape to close
- Used for: Delete, Suspend, Cancel, Refund, Force logout

**Edit Modal**:
- Title: "Edit [Resource Name]"
- Form fields inline
- Save and Cancel buttons
- Width: 480px default, 640px for complex forms
- Footer always visible (not scrollable)
- Touch outside or Escape to close with unsaved changes warning

**Create Modal**:
- Same as Edit Modal but title: "Create New [Resource]"
- Form starts empty
- On successful creation, modal closes and new item appears in parent list

**Preview Modal**:
- Title: Resource name
- Content: Read-only view of the resource
- Close button (X) only
- Width: 800px for images, 640px for content
- Used for: Image preview, invoice preview, template preview

### 14.5 Notification Patterns

**Toast Notification**: Appears at top-right, auto-dismisses after 5 seconds.
- Types: Success (green), Error (red), Warning (amber), Info (blue)
- Content: Icon + Title + Message (optional action button)
- Stacking: Multiple toasts stack vertically
- Dismiss: Click or swipe to dismiss
- Used for: Action confirmations, errors, quick feedback

**Banner Notification**: Full-width bar at top of content area, persistent until dismissed.
- Types: Warning (amber bg for deprecation notices), Info (blue bg for announcements), Error (red bg for system issues)
- Content: Icon + Message + Optional action link + Dismiss button
- Used for: System maintenance notices, API deprecation, integration issues

**Inline Notification**: Placed within a form or section.
- Types: Error (red border, below a specific field), Warning (amber bg, between sections)
- Used for: Validation errors, duplicate warnings, unsaved changes

### 14.6 Loading Patterns

**Skeleton Screens**: Used for initial page load of data-driven content.
- Table skeleton: 5-8 rows of shimmering rectangles matching column proportions
- Detail skeleton: Shimmering blocks matching the layout structure
- Card skeleton: Shimmering rectangle + lines for card-based layouts

**Spinner**: Used for button submissions and inline actions.
- Small (16px): In buttons, inline saves
- Medium (32px): Section-level loading
- Large (48px): Full-page loading (rare, only on initial auth check)

**Progress Bar**: Used for background operations with known duration.
- Determinate: Percentage display for uploads, exports, imports
- Indeterminate: Continuous animation for operations without ETA (job queues)
- Placement: Below the triggered action, or in a dedicated progress panel

**Skeleton Animation**: CSS shimmer effect using a linear gradient sweep across placeholder elements. Duration: 1.5s loop. Uses `bg-gray-200` with a white sweep.

---

## 15. Access Control

### 15.1 Role Hierarchy

The admin panel has four built-in roles with a strict hierarchy:

```
SUPER_ADMIN (level 100)
    ↓
ADMIN (level 75)
    ↓
SUPPORT (level 50)
    ↓
CONTENT_MANAGER (level 25)
```

Each role inherits permissions from all roles below it in the hierarchy. A user with a higher-level role can manage users with lower-level roles (but not peers or superiors).

**Role Capabilities Overview**:

| Capability | SUPER_ADMIN | ADMIN | SUPPORT | CONTENT_MANAGER |
|------------|-------------|-------|---------|-----------------|
| Full system access | ✓ | ✓ | ✗ | ✗ |
| User management (all) | ✓ | ✓ | ✗ | ✗ |
| Company management (all) | ✓ | ✓ | Assigned only | ✗ |
| Product management | ✓ | ✓ | Read only | ✓ |
| Order management | ✓ | ✓ | Assigned only | ✗ |
| Program management | ✓ | ✓ | Read only | Read only |
| Content management | ✓ | ✓ | ✗ | ✓ |
| Notification management | ✓ | ✓ | ✗ | ✗ |
| Analytics (all) | ✓ | ✓ | Limited | Limited |
| Settings | ✓ | Partial | ✗ | ✗ |
| Audit logs | ✓ | ✓ | ✗ | ✗ |
| Support tickets | ✓ | ✓ | ✓ | ✗ |
| Maintenance | ✓ | Partial | ✗ | ✗ |
| Impersonation | ✓ | ✗ | ✗ | ✗ |

### 15.2 Permission System

Granular CRUD permissions are defined per resource and per role.

**Permission Matrix Structure**:

| Resource | Permission | SUPER_ADMIN | ADMIN | SUPPORT | CONTENT_MANAGER |
|----------|-----------|-------------|-------|---------|-----------------|
| users | create | ✓ | ✓ | ✗ | ✗ |
| users | read | ✓ | ✓ | ✓ | ✗ |
| users | update | ✓ | ✓ | ✗ | ✗ |
| users | delete | ✓ | ✗ | ✗ | ✗ |
| users | suspend | ✓ | ✓ | ✗ | ✗ |
| users | impersonate | ✓ | ✗ | ✗ | ✗ |
| companies | create | ✓ | ✓ | ✗ | ✗ |
| companies | read | ✓ | ✓ | ✓ | ✗ |
| companies | update | ✓ | ✓ | ✗ | ✗ |
| companies | delete | ✓ | ✗ | ✗ | ✗ |
| companies | verify | ✓ | ✓ | ✗ | ✗ |
| products | create | ✓ | ✓ | ✗ | ✓ |
| products | read | ✓ | ✓ | ✓ | ✓ |
| products | update | ✓ | ✓ | ✗ | ✓ |
| products | delete | ✓ | ✓ | ✗ | ✗ |
| products | approve | ✓ | ✓ | ✗ | ✗ |
| orders | create | ✓ | ✓ | ✗ | ✗ |
| orders | read | ✓ | ✓ | ✓ | ✗ |
| orders | update | ✓ | ✓ | ✓ | ✗ |
| orders | refund | ✓ | ✓ | ✗ | ✗ |
| orders | cancel | ✓ | ✓ | ✓ | ✗ |
| programs | create | ✓ | ✓ | ✗ | ✗ |
| programs | read | ✓ | ✓ | ✓ | ✓ |
| programs | update | ✓ | ✓ | ✗ | ✗ |
| programs | approve | ✓ | ✓ | ✗ | ✗ |
| programs | cancel | ✓ | ✓ | ✗ | ✗ |
| content | create | ✓ | ✓ | ✗ | ✓ |
| content | read | ✓ | ✓ | ✓ | ✓ |
| content | update | ✓ | ✓ | ✗ | ✓ |
| content | delete | ✓ | ✓ | ✗ | ✓ |
| content | publish | ✓ | ✓ | ✗ | ✓ |
| settings | read | ✓ | ✓ | ✗ | ✗ |
| settings | update | ✓ | ✗ | ✗ | ✗ |
| reports | read | ✓ | ✓ | ✓ | ✓ |
| reports | export | ✓ | ✓ | ✗ | ✗ |
| reports | schedule | ✓ | ✓ | ✗ | ✗ |
| support | create | ✓ | ✓ | ✓ | ✗ |
| support | read | ✓ | ✓ | ✓ | ✗ |
| support | update | ✓ | ✓ | ✓ | ✗ |
| support | delete | ✓ | ✗ | ✗ | ✗ |
| maintenance | backup | ✓ | ✗ | ✗ | ✗ |
| maintenance | cache | ✓ | ✓ | ✗ | ✗ |
| maintenance | reindex | ✓ | ✓ | ✗ | ✗ |

**Implementation**: Permissions are stored as a JSONB field mapping resource+action to boolean. Example:

```json
{
  "users:create": true,
  "users:read": true,
  "users:update": true,
  "users:delete": false,
  "orders:read": true,
  "orders:refund": false
}
```

Permissions are evaluated on every request via a middleware that checks:
1. User's system role base permissions
2. Any individual user overrides
3. Any company-scoped restrictions

### 15.3 Company-Scoped Permissions

Support agents and certain admin operations can be scoped to specific companies:

- **Admin**: Can see and manage all companies by default. No scope restriction.
- **Support**: Can only see companies assigned to them. Assignment is done via company detail → Members tab → "Assign Support Agent."
- **Content Manager**: Can see and edit content for all companies (blog, case studies, testimonials are platform-wide, not company-scoped).

Company-scoped permissions are stored in the `company_members` table as a `permissions` JSONB override.

### 15.4 IP Whitelisting for Super Admin

An additional security layer for super admin access:

**Configuration** at `/admin/settings/security`:
- Enable/disable IP whitelisting toggle
- IP/CIDR list input (one entry per line)
- Example entries:
  ```
  103.21.244.0/22
  203.0.113.45
  198.51.100.0/24
  ```

**Behavior**:
- When enabled, super admin users can only log in from whitelisted IP addresses
- Non-whitelisted IP attempts receive a 403 response with: "Access restricted. Your IP is not whitelisted. Contact your system administrator."
- Failed whitelist check is logged in audit logs
- Support, Content Manager, and regular Admin roles are NOT affected by IP whitelisting
- If all super admins would be locked out, a breaker mechanism exists: A secondary super admin account can be designated as "emergency access" with a different authentication path (e.g., hardware key + SMS OTP) that bypasses IP whitelisting

**Emergency Access**:
- Configured during initial setup: backup super admin email + phone
- Access flow: `/admin/emergency` → Enter backup admin email → Receive OTP on phone → Enter OTP → Temporary 15-minute session bypassing IP whitelist
- Emergency access generates a critical alert sent to all super admins

---

*This document is Book 11 of the UVACAS Enterprise Product Blueprint. It defines the complete Admin System specification including dashboard, user management, company management, product management, order management, program management, CMS, notifications, analytics, settings, audit logs, support system, backup/maintenance, UI patterns, and access control. Every section is implementation-ready with specific behaviors, validations, data sources, and UI specifications.*
