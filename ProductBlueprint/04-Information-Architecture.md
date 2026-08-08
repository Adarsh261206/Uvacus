# Book 04 — Information Architecture

## Complete Sitemap, Navigation, User Journeys, and Page Specifications for UVACAS Corporate Gifting Platform

---

## 1. Information Architecture Principles

The IA governs how content, products, and functionality are organized, labeled, and interconnected.

### Design Principles for IA

| Principle | Application |
|-----------|-------------|
| **Progressive Disclosure** | Show enough to decide, not everything at once |
| **Occasion-First Navigation** | Corporate buyers think "Diwali" before "Hampers" |
| **Role-Based Views** | HR sees employee gifting; Marketing sees client gifting |
| **Curated Not Exhaustive** | Guide choices, don't dump options |
| **Budget as Primary Filter** | "How much per gift?" is the first question |
| **Consistent Labeling** | Same term means same thing everywhere |

---

## 2. Complete Sitemap

### 2.1 Public Website (Marketing + Catalog)

```
uvacas.com/
│
├── Home (/)                              # Landing, value prop, trust signals
│
├── Gifts (/)                             # Main catalog hub
│   ├── By Occasion
│   │   ├── Diwali Corporate Gifts
│   │   ├── Holi Gifts
│   │   ├── New Year Gifts
│   │   ├── Employee Welcome Kits
│   │   ├── Work Anniversary Gifts
│   │   ├── Client Appreciation Gifts
│   │   ├── Conference Giveaways
│   │   ├── Festive Hampers
│   │   └── Corporate Awards
│   ├── By Budget
│   │   ├── Under ₹200
│   │   ├── ₹200-₹500
│   │   ├── ₹500-₹1,000
│   │   ├── ₹1,000-₹2,000
│   │   ├── ₹2,000-₹5,000
│   │   └── ₹5,000+
│   ├── By Category
│   │   ├── Gourmet & Edible Gifts
│   │   ├── Tech & Gadgets
│   │   ├── Desk & Office
│   │   ├── Drinkware & Barware
│   │   ├── Bags & Travel
│   │   ├── Apparel & Accessories
│   │   ├── Wellness & Self-Care
│   │   ├── Eco-Friendly & Sustainable
│   │   ├── Awards & Trophies
│   │   └── Gift Cards & Vouchers
│   ├── By Team
│   │   ├── For HR Teams
│   │   ├── For Marketing Teams
│   │   ├── For Sales Teams
│   │   ├── For CXOs
│   │   └── For Event Planners
│   └── Curated Collections
│       ├── The Welcome Edit (Onboarding kits)
│       ├── The Festive Collection (Diwali/Holi)
│       ├── The Appreciation Edit (Client gifts)
│       ├── The Wellness Edit (Self-care focus)
│       ├── The Eco Edit (Sustainable gifts)
│       ├── The Premium Edit (Executive gifts)
│       └── The Swag Edit (Branded merchandise)
│
├── Product Details (/gifts/[slug])       # Individual product page
│   ├── Product images (gallery)
│   ├── Pricing and MOQ
│   ├── Customization options
│   ├── Add to cart / Quote request
│   └── Related products
│
├── Solutions (/solutions)                # B2B use cases
│   ├── Employee Gifting (/solutions/employee-gifting)
│   ├── Client Gifting (/solutions/client-gifting)
│   ├── Event Gifting (/solutions/event-gifting)
│   ├── Branded Merchandise (/solutions/branded-merchandise)
│   └── Festive Gifting (/solutions/festive-gifting)
│
├── Platform (/platform)                  # Product features
│   ├── Program Dashboard
│   ├── Curation Engine
│   ├── Brand Store
│   ├── Gifting Automation
│   ├── Analytics & Reports
│   ├── Integrations
│   └── Choice-Based Gifting
│
├── Pricing (/pricing)                    # Transparent pricing tiers
│   ├── Free Tier
│   ├── Growth Tier (₹5,000/mo)
│   ├── Pro Tier (₹15,000/mo)
│   └── Enterprise (Custom)
│
├── Case Studies (/case-studies)          # Social proof
│   ├── [Client Name] — Employee Onboarding
│   ├── [Client Name] — Diwali 5000 Hampers
│   ├── [Client Name] — Brand Store Launch
│   └── [Client Name] — Conference Giveaways
│
├── Resources (/resources)                # Content marketing
│   ├── Blog (/blog)
│   │   ├── Corporate Gifting Strategy
│   │   ├── Employee Engagement
│   │   ├── Gift Ideas & Trends
│   │   └── Industry Insights
│   ├── Guides (/guides)
│   │   ├── Corporate Gifting Guide 2026
│   │   ├── Employee Onboarding Kit Guide
│   │   ├── Diwali Gifting Guide
│   │   └── ROI of Employee Gifting
│   ├── Gifting Statistics (/statistics)
│   ├── Gifting Calculator (/calculator)
│   └── Curation Quiz (/quiz)
│
├── About (/about)                        # Brand story
│   ├── Founder Story
│   ├── Our Values
│   ├── Our Team
│   ├── Press & Media
│   └── Careers
│
├── Contact (/contact)                    # Get in touch
│   ├── Sales Inquiry
│   ├── Support
│   ├── Partnership
│   └── Vendor Registration
│
├── FAQ (/faq)                            # Objection handling
│
├── Legal (/legal)
│   ├── Privacy Policy
│   ├── Terms of Service
│   ├── Shipping Policy
│   ├── Return & Refund Policy
│   └── Cookie Policy
│
└── Locations (/locations)                # City-specific pages
    ├── Mumbai
    ├── Delhi/NCR
    ├── Bangalore
    ├── Hyderabad
    ├── Chennai
    ├── Pune
    ├── Kolkata
    └── Ahmedabad
```

### 2.2 App (Authenticated)

```
app.uvacas.com/
│
├── Dashboard (/)                         # Role-based home
│   ├── Active Programs
│   ├── Quick Actions
│   ├── Recent Orders
│   ├── Upcoming Events
│   └── Analytics Snapshot
│
├── Programs (/programs)                  # Gifting programs
│   ├── Create Program (/programs/new)
│   │   ├── Step 1: Program Details (name, occasion, timeline)
│   │   ├── Step 2: Recipient List (upload/bulk/add)
│   │   ├── Step 3: Gift Selection (catalog + curation)
│   │   ├── Step 4: Customization (branding, packaging, note)
│   │   ├── Step 5: Review & Budget
│   │   └── Step 6: Launch
│   ├── Program Details (/programs/[id])
│   │   ├── Overview
│   │   ├── Recipients
│   │   ├── Gifts
│   │   ├── Tracking
│   │   ├── Budget
│   │   └── Feedback
│   └── Program Templates (/programs/templates)
│
├── Catalog (/catalog)                    # Full product database
│   ├── Search & Filters
│   ├── Curated Collections
│   ├── Saved Products
│   └── Recently Viewed
│
├── Brand Store (/brand-store)            # White-label store
│   ├── Store Setup
│   ├── Product Selection
│   ├── Branding & Design
│   ├── Store Preview
│   └── Orders & Fulfillment
│
├── Orders (/orders)                      # Order management
│   ├── Active Orders
│   ├── Order History
│   ├── Order Details (/orders/[id])
│   └── Bulk Upload Status
│
├── Reports (/reports)                    # Analytics
│   ├── Program Performance
│   ├── Budget vs Actual
│   ├── Recipient Satisfaction
│   ├── Delivery Report
│   └── Export Data
│
├── Recipients (/recipients)              # Contact management
│   ├── Recipient Groups
│   ├── Import/Export
│   └── Address Book
│
├── Settings (/settings)
│   ├── Company Profile
│   ├── Team Members
│   ├── Budgets & Permissions
│   ├── Integrations
│   ├── Billing & Invoices
│   └── Notifications
│
├── Inbox (/inbox)                        # Communications
│   ├── Messages
│   ├── Notification History
│   └── Support Tickets
│
└── Help (/help)
    ├── Knowledge Base
    ├── Video Tutorials
    ├── Live Chat
    └── Contact Support
```

---

## 3. Navigation Architecture

### 3.1 Primary Navigation (Header)

```
[Logo]   [Gifts ▾]  [Solutions ▾]  [Platform ▾]  [Pricing]  [Resources ▾]  [Contact]
                                             [Start Free] [Login]
```

### 3.2 Gifts Dropdown (Mega Menu)

```
GIFTS
┌─────────────────────────────────────────────────────────────────────────────┐
│ BY OCCASION          │ BY BUDGET         │ BY CATEGORY      │ BY TEAM       │
│──────────────────────│───────────────────│──────────────────│───────────────│
│ 🪔 Diwali Gifts     │ Under ₹200       │ 🍫 Gourmet       │ 👥 HR Teams   │
│ 🎉 New Year Gifts   │ ₹200 - ₹500     │ 💻 Tech & Gadgets │ 📢 Marketing   │
│ 🌸 Holi Gifts       │ ₹500 - ₹1,000   │ 🖥️ Desk & Office  │ 💼 Sales Teams │
│ 👋 Welcome Kits     │ ₹1,000 - ₹2,000 │ 🥤 Drinkware      │ 👔 CXOs        │
│ 🏆 Work Anniversary │ ₹2,000 - ₹5,000 │ 🎒 Bags & Travel  │ 📅 Events      │
│ ❤️ Client Appreciation│ ₹5,000+        │ 👕 Apparel        │               │
│ 📋 Conference Gifts │                   │ 🌿 Eco-Friendly   │               │
│ 🎁 Festive Hampers  │                   │ 🏆 Awards         │               │
│ 🏅 Corporate Awards │                   │ 💳 Gift Cards     │               │
└─────────────────────────────────────────────────────────────────────────────┘
│ CURATED COLLECTIONS: The Welcome Edit │ The Festive Edit │ The Premium Edit │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.3 Solutions Dropdown

```
SOLUTIONS
┌─────────────────────────────────────────────────────────────────┐
│ FOR YOUR TEAM                      │ USE CASES                  │
│────────────────────────────────────│───────────────────────────│
│ 👥 Employee Gifting               │ 🏢 New Hire Onboarding    │
│ 🤝 Client Gifting                 │ 🎯 Employee Recognition   │
│ 📋 Event Gifting                  │ 🎪 Conference Giveaways   │
│ 🏪 Branded Merchandise            │ 🪔 Festive Celebrations   │
│ 🪔 Festive Gifting                │ 💝 Client Appreciation    │
│                                   │ 🎁 Corporate Gifts        │
└─────────────────────────────────────────────────────────────────┘
```

### 3.4 Platform Dropdown

```
PLATFORM
┌─────────────────────────────────────────────────────────────────┐
│ FEATURES                          │ WHY UVACAS                  │
│──────────────────────────────────│───────────────────────────│
│ 📊 Program Dashboard             │ 🎯 Curation Intelligence   │
│ 🛍️ Brand Store                   │ 🔒 Trust & Compliance      │
│ 🤖 Gifting Automation            │ 🌍 Pan-India Delivery      │
│ 📈 Analytics & ROI               │ ⚡ Low MOQ, Fast Turnaround│
│ 🔗 Integrations                  │ 💎 Premium Quality         │
│ 🎁 Choice-Based Gifting          │                             │
└─────────────────────────────────────────────────────────────────┘
```

### 3.5 Resources Dropdown

```
RESOURCES
┌─────────────────────────────────────────────────────────────────┐
│ LEARN                             │ TOOLS                       │
│──────────────────────────────────│───────────────────────────│
│ 📝 Blog                         │ 🧮 Gifting Budget Calc    │
│ 📚 Guides & eBooks              │ 🎯 Curation Quiz          │
│ 📊 Gifting Statistics           │ 📋 Free Sample Request    │
│ 🏆 Case Studies                 │                             │
│ ❓ FAQ                           │                             │
└─────────────────────────────────────────────────────────────────┘
```

### 3.6 Mobile Navigation

```
[Logo]  [☰ Menu]  [🔍 Search]

☰ Menu:
  ─────────────────────
  Gifts
    → By Occasion
    → By Budget
    → By Category
    → Curated Collections
  Solutions
    → Employee Gifting
    → Client Gifting
    → Event Gifting
    → Branded Merchandise
    → Festive Gifting
  Platform
    → Dashboard
    → Brand Store
    → Automation
    → Analytics
    → Integrations
  Pricing
  Resources
    → Blog
    → Guides
    → Case Studies
    → FAQ
  About Us
  Contact
  ─────────────────────
  [Start Free]  [Login]
```

---

## 4. User Journeys

### 4.1 Journey 1: HR Manager — Diwali Gifting for 500 Employees

```
Awareness → "Diwali is 6 weeks away, I need to start planning."

Step 1: Google → "corporate diwali gifts india" → UVACAS Blog Post
  Page: Blog (10 Diwali Gift Ideas for 2026)
  CTAs: "Get the Diwali Gifting Guide" | "Start Your Diwali Program"
  → Downloads guide (lead capture)

Step 2: Email nurturing → "Plan Your Diwali Gifting in 3 Easy Steps"
  → Clicks to Solutions/Festive Gifting page

Step 3: Solutions Page (/solutions/festive-gifting)
  Content: Diwali-specific programs, case studies, curated collections
  CTAs: "Browse Diwali Collection" | "Book a Free Consultation"

Step 4: Catalog filtered by Diwali (/gifts?occasion=diwali)
  Filters: Budget ₹500-₹1,000, Employee gifting
  → Saves 3-4 products to wishlist
  → Takes Curation Quiz → Gets personalized recommendations

Step 5: "Not sure yet" → Requests Free Samples
  Form: Name, Company, Phone, Products interested in
  → UVACAS sends sample kit in 2-3 days

Step 6: Receives samples → Impressed → Signs up for Growth Plan
  → Creates Program (/programs/new)

Step 7: Program Setup
  Step 1: "Diwali 2026 Employee Gifts" — 500 recipients
  Step 2: Uploads employee list (CSV with names, cities)
  Step 3: Selects products from saved wishlist + recommendations
     → 2 options: Premium Hamper (₹850) + Eco Hamper (₹650)
     → "Let employees choose" (Choice-Based Gifting) — 70% opt for premium
  Step 4: Uploads company logo, selects packaging theme
     → Real-time mockup preview
  Step 5: Review — ₹4,25,000 total (500 × ₹850)
     → Budget alert: ₹4.25L vs ₹5L budget — green
  Step 6: Launches program

Step 8: Program Dashboard
  → Recipients get email/link → Choose their gift → Enter address
  → Tracks: 320 confirmed, 180 pending, reminders sent

Step 9: Fulfillment
  → Production in progress (7 days)
  → Quality check photos
  → Dispatch (5 days across cities)
  → Real-time tracking
  → 98% delivered within SLA

Step 10: Post-Delivery
  → Automated feedback collection
  → 4.7/5 satisfaction score
  → 25% recipients posted on LinkedIn (tagged company)
  → Program report generated automatically

End State: 
  → HR Manager feels relieved, successful, appreciated
  → Schedules recurring program for next year
  → Becomes UVACAS advocate within her network
```

### 4.2 Journey 2: Procurement Manager — New Vendor Evaluation

```
Trigger → "Marketing wants a new gifting vendor. Need to evaluate."

Step 1: Receives vendor shortlist from Marketing
  → UVACAS is one of 3 vendors

Step 2: Visits UVACAS website
  → Scrolls to trust bar (client logos)
  → Seeks: TapWell, Urban Company, Aditya Birla — "recognizable brands"
  → Scrolls further to compliance section
  → Sees: GST registered, MSME certified, 5+ years in business

Step 3: Clicks "Pricing" in navigation
  → Sees transparent pricing tiers
  → No hidden fees, clear what's included
  → Downloads pricing PDF

Step 4: Visits Case Studies
  → Reads "How [Client] managed Diwali gifting for 5000 employees"
  → Specifics: timeline, budget, satisfaction rate
  → Notes: "Delivered on time, under budget"

Step 5: Clicks "Contact Sales"
  → Form: Request for proposal
  → Receives compliance document pack within 24 hours
  → Documents: GST certificate, MSME registration, Client list, Sample invoice, Draft contract

Step 6: Internal evaluation
  ✓ Competitive pricing (matches current vendor)
  ✓ Lower MOQ (50 vs current 200)
  ✓ Better compliance documentation
  ✓ Better product quality (samples seen)
  ✓ Good client references

Step 7: Decision → Add UVACAS as approved vendor
  → Sends PO for pilot program (200 employee welcome kits)

End State:
  → Procurement manager has CYA documentation
  → VIP (Vendor In Process) status in system
  → Pilot program to validate
```

### 4.3 Journey 3: Admin — Urgent Client Gift

```
Trigger → CEO calls: "I need a gift for a client meeting tomorrow at 10 AM."

Step 1: Panic → Opens Google → "premium gift delivery tomorrow mumbai"
  → UVACAS ad or organic result

Step 2: Lands on Homepage
  → Quick navigation to "Ready-to-Ship" section
  → Filters: "Express Delivery Available"

Step 3: Selects "The Executive Hamper" (₹2,500)
  → Features "Deliver tomorrow in Mumbai"
  → Clicks "Order Now" (no account needed)

Step 4: Checkout Flow
  → Email/Phone (guest checkout)
  → Recipient Name, Company, Address
  → Gift Message: "Thank you for your partnership. Looking forward to many more milestones together."
  → Premium gift wrap: ✓
  → Handwritten note: ✓ (+₹150)
  → Payment: Credit Card / UPI

Step 5: Confirmation
  → "Order #UV1234 confirmed"
  → "Estimated delivery: Tomorrow, 9-11 AM"
  → Real-time tracking link

Step 6: Next Morning
  → Tracking shows "Out for delivery"
  → 10:15 AM: "Delivered ✓"
  → CEO gets confirmation

End State:
  → Admin is the hero
  → UVACAS is bookmarked for urgent needs
```

### 4.4 Journey 4: Marketing Director — Brand Store Setup

```
Trigger → "We need a company store for branded merchandise."

Step 1: Searches "corporate brand store india"
  → Finds UVACAS Platform page

Step 2: Books demo
  → 30-min demo showing brand store capabilities
    • White-label store with company branding
    • 50 pre-selected products
    • Employee login with budget allocation
    • Order tracking and fulfillment
    • Analytics dashboard

Step 3: Signs up for Pro Plan (₹15,000/mo)
  → Store Setup Wizard:
    1. Upload company logo, brand colors, brand guidelines
    2. Select 50 products from catalog (or add custom items)
    3. Set pricing (cost to company, employee subsidy)
    4. Design store layout (templates)
    5. Set up employee access (SSO / email domain)
    6. Preview store → Launch

Step 4: Store goes live
  → Employees access store.uvacas.com/[companyname]
  → Browse, select, order company merchandise
  → Budget limits per employee/quarter
  → Orders pooled, fulfilled weekly

Step 5: Marketing Director dashboard
  → Total orders: 340 in first month
  → Top products: T-shirt, hoodie, water bottle
  → Budget utilization: 68%
  → Employee satisfaction: 4.5/5

End State:
  → Recurring monthly revenue
  → Brand consistency across employee swag
  → Analytics to optimize product selection
```

---

## 5. Page Specifications

### 5.1 Homepage

**Objective:** Convert visitors into leads or program starts within 15 seconds.

**Target Persona:** HR Manager / Marketing Manager (first visit)

**Above Fold:**
```
┌─────────────────────────────────────────────────────┐
│ [Logo]  [Gifts▾] [Solutions▾] [Pricing] [Login]    │
│                                       [Start Free▸] │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ❝Corporate Gifts That                             │
│   Strengthen Relationships❞                        │
│                                                     │
│  From employee onboarding to client appreciation — │
│  beautifully curated, seamlessly delivered.         │
│                                                     │
│  [Start Your Gifting Journey ▸]  [Browse Gifts ▸]  │
│                                                     │
│  ✦ Trusted by 100+ Companies across India          │
│  [Client Logo] [Client Logo] [Client Logo] ...     │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Sections (in order):**
1. **Hero** — Value prop, dual CTAs, trust bar
2. **Trust Bar** — Client logos (carousel)
3. **By Occasion** — "What are you gifting for?" — visual cards for Diwali, Welcome Kits, Client Appreciation, etc.
4. **How It Works** — 3 steps: Choose, Customize, Deliver
5. **Curated Collections** — Featured curated sets with pricing
6. **By Budget** — "Find gifts in your budget" — price band buttons
7. **For Your Team** — Role-based CTAs (HR, Marketing, Sales, CXO)
8. **Trust Section** — Testimonials + Case Studies
9. **Why UVACAS** — Differentiators (End-to-end, Low MOQ, Pan-India, Premium Quality)
10. **Platform Preview** — Dashboard screenshot + feature highlights
11. **FAQ** — Expandable top objections
12. **Final CTA** — "Ready to transform your corporate gifting?"
13. **Footer** — All links, compliance, social

**CTAs:**
- Primary: "Start Your Gifting Journey" → Quiz or program creation
- Secondary: "Browse Gifts" → Catalog
- Tertiary: "Talk to Sales" → Contact form

**SEO Elements:**
- Title: "UVACAS — Premium Corporate Gifts That Strengthen Relationships"
- Meta Description: "From employee onboarding to client appreciation, UVACAS delivers beautifully curated corporate gifting experiences across India. Start your gifting journey today."
- H1: "Corporate Gifts That Strengthen Relationships"

**Conversion Goals:**
- Primary: "Start Your Gifting Journey" clicks
- Secondary: "Browse Gifts" clicks
- Tertiary: Lead form submissions

---

### 5.2 Catalog Page

**Objective:** Help buyers find the right gift quickly and confidently.

**Layout:** Filter sidebar (desktop) / Filter drawer (mobile) + Product grid

**Filter Types:**
- Occasion (checkbox)
- Budget (range slider + quick buttons)
- Category (checkbox)
- Recipient type (HR, Client, Event, etc.)
- Delivery timeline (Standard, Express)
- For who (Men, Women, Unisex, Team)
- Brand (checkbox — branded products)

**Product Card:**
```
┌─────────────────────┐
│      [Image]        │
│  ★ Bestseller       │
├─────────────────────┤
│ Product Name        │
│ Category            │
│ ₹499 - ₹899        │
│ [Customizable ✓]    │
│                     │
│ [Add to Wishlist]   │
│ [Quick View]        │
└─────────────────────┘
```

**Sorting Options:**
- Relevance (default)
- Price: Low to High
- Price: High to Low
- Best Selling
- New Arrivals

**Empty State:**
"No gifts match your filters. Try adjusting your budget or occasion, or [let us curate a collection for you]."

**SEO Elements:**
- Title: "[Category] Corporate Gifts | UVACAS"
- Canonical URL
- Breadcrumb: Home > Gifts > [Category]
- Schema: ItemList

**Conversion Goals:**
- Product views
- Add to wishlist
- Start program with selected products

---

### 5.3 Product Detail Page

**Objective:** Convince buyer this is the right product for their needs.

**Layout:**
```
┌──────────────────────────────┬──────────────────────────────┐
│                              │  Product Name                │
│     Product Gallery          │  SKU: UV-XXXX               │
│     (3-5 images)             │                              │
│                              │  ★★★★★ (12 reviews)         │
│                              │                              │
│                              │  Price Range:                │
│                              │  ₹499 (50+ units)           │
│                              │  ₹599 (10-49 units)         │
│                              │  ₹699 (1-9 units)           │
│                              │                              │
│                              │  Customization:              │
│                              │  [Upload Logo ▸]             │
│                              │  [Preview Mockup ▸]          │
│                              │                              │
│                              │  Delivery:                   │
│                              │  ✓ Standard (5-7 days)      │
│                              │  ⚡ Express (2-3 days)      │
│                              │                              │
│                              │  MOQ: 10 units               │
│                              │                              │
│                              │  Quantity: [10] [-] [+]     │
│                              │                              │
│                              │  [Add to Program ▸]          │
│                              │  [Request Sample ▸]          │
│                              │  [Save to Wishlist ♡]       │
│                              │                              │
├──────────────────────────────┴──────────────────────────────┤
│  Description                                                 │
│  ─────────────────────────────────────                      │
│  Full product description, features, materials, dimensions   │
│                                                              │
│  Perfect For:                                                │
│  🏢 Employee Welcome Kits  🎉 Festive Gifting              │
│  🤝 Client Appreciation     📋 Conference Giveaways         │
│                                                              │
│  What's Included:                                            │
│  ☑ Premium product with custom branding                     │
│  ☑ Elegant packaging with your logo                         │
│  ☑ Personalized message card                                │
│  ☑ Pan-India delivery                                        │
│                                                              │
│  Also Viewed: [Product] [Product] [Product]                  │
└──────────────────────────────────────────────────────────────┘
```

**Trust Elements:**
- Review count and rating
- "X companies bought this this month"
- Client photos (real deliveries)
- Quality guarantee badge

**SEO Elements:**
- Product schema (Product, Offer, AggregateRating)
- Breadcrumb
- Rich snippet with price

**Conversion Goals:**
- Add to Program
- Request Sample

---

### 5.4 Solutions: Employee Gifting

**Objective:** Show HR teams that UVACAS is the best partner for employee gifting.

**Structure:**
1. **Hero** — "Delight Your Employees, Strengthen Your Culture"
2. **Problem Statement** — "Generic gifts don't engage. Wrong gifts damage culture."
3. **UVACAS Solution** — Curated, personalized, choice-based gifting
4. **Use Cases** — Onboarding, Anniversary, Festive, Recognition, Wellness
5. **How It Works** — 4-step process
6. **Case Study** — Real results (satisfaction %, retention impact)
7. **Budget Calculator** — "How many employees? What budget? See pricing."
8. **CTA** — "Start Your Employee Gifting Program"

**SEO Elements:**
- Title: "Employee Gifting Solutions | UVACAS"
- Target Keywords: employee gifting, employee welcome kits, employee recognition gifts

---

### 5.5 Pricing Page

**Objective:** Convert free/curious users into paid subscribers.

**Layout:** 4-tier comparison table

| Feature | Free | Growth (₹5K/mo) | Pro (₹15K/mo) | Enterprise |
|---------|------|-----------------|---------------|------------|
| Catalog access | ✓ 500 products | ✓ 3,000 products | ✓ 3,000+ products | ✓ Full catalog |
| Orders/month | 5 | 50 | Unlimited | Unlimited |
| Recipients/program | 10 | 200 | 1,000 | Custom |
| Program dashboard | ✗ | ✓ Basic | ✓ Advanced | ✓ Custom |
| Brand store | ✗ | ✗ | ✓ | ✓ White-label |
| Team accounts | 1 | 3 | 10 | Unlimited |
| Analytics | ✗ | Basic | Advanced | Custom |
| API Access | ✗ | ✗ | ✓ | ✓ Priority |
| Dedicated support | ✗ | Email | Phone | Account manager |
| Custom integrations | ✗ | ✗ | ✗ | ✓ |
| SLA Guarantee | ✗ | ✗ | Standard | Premium |

**CTA per tier:**
- Free: "Get Started Free"
- Growth: "Start 14-Day Trial"
- Pro: "Start 14-Day Trial"
- Enterprise: "Contact Sales"

**Trust Elements:**
- "No long-term contracts. Cancel anytime."
- "100+ companies trust UVACAS"
- "Start free, upgrade when you need more"

**SEO Elements:**
- Title: "Pricing — UVACAS Corporate Gifting Platform"
- Meta: "Transparent pricing for corporate gifting. Start free, upgrade as you grow. No hidden fees."

---

### 5.6 About Page

**Objective:** Build trust through the founder story and company values.

**Structure:**
1. **Hero** — Founder photo + "From Corporate Professional to Gifting Entrepreneur"
2. **Founder Story** — Full narrative (CS background → passion for gifting → UVACAS)
3. **Our Values** — Thoughtfulness, Trustworthiness, Excellence, Innovation, Relationship First
4. **Timeline** — 5-year journey (key milestones)
5. **Team** — Current team (builds human connection)
6. **Why UVACAS** — Brand differentiators
7. **Press & Media** — (If any)
8. **CTA** — "Let's Create Something Memorable Together"

**SEO Elements:**
- Title: "About UVACAS — Our Story & Values"
- Schema: Organization, Person (Founder)

---

## 6. Footer Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [Logo]  Delivering Smiles. Creating Connections.                           │
│                                                                             │
│ GIFTS BY OCCASION  │ SOLUTIONS        │ PLATFORM       │ COMPANY           │
│────────────────────│──────────────────│────────────────│───────────────────│
│ Diwali Gifts       │ Employee Gifting │ Dashboard      │ About Us          │
│ New Year Gifts     │ Client Gifting   │ Brand Store    │ Founder Story     │
│ Holi Gifts         │ Event Gifting    │ Automation     │ Press             │
│ Welcome Kits       │ Branded Merch    │ Analytics      │ Careers           │
│ Client Appreciation│ Festive Gifting  │ Integrations   │ Contact           │
│ Conference Gifts   │                  │ Pricing        │                   │
│ Awards             │                  │                │                   │
│                                                                             │
│ RESOURCES          │ BUDGET           │ LEGAL          │ CONNECT           │
│────────────────────│──────────────────│────────────────│───────────────────│
│ Blog               │ Under ₹200       │ Privacy Policy │ [LinkedIn]        │
│ Guides             │ ₹200-₹500       │ Terms of Use   │ [Instagram]       │
│ Case Studies       │ ₹500-₹1,000     │ Shipping Policy│ [Facebook]        │
│ FAQ                │ ₹1,000-₹2,000   │ Refund Policy  │ [WhatsApp]        │
│ Gifting Statistics │ ₹2,000-₹5,000   │ Cookie Policy  │                   │
│ Curation Quiz      │ ₹5,000+         │                │                   │
│                                                                             │
│ ─────────────────────────────────────────────────────────────────────      │
│ © 2026 UVACAS Gifting Solution. All rights reserved.                       │
│ +91 91678 76707  |  info@uvacas.com                                         │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. Breadcrumb Strategy

**Pattern:** Home > [Category] > [Subcategory] > [Product Name]

**Examples:**
- Home > Gifts > By Occasion > Diwali Gifts
- Home > Gifts > By Budget > ₹500-₹1,000
- Home > Solutions > Employee Gifting
- Home > Resources > Blog > Corporate Gifting Trends 2026

**SEO Benefits:**
- BreadcrumbList schema
- Internal linking improvement
- User orientation in site hierarchy
- Reduced bounce rate

---

## 8. Search Strategy

### Site Search
- Full-text search across products, categories, blog
- Typo tolerance
- Faceted filtering
- Search suggestions with thumbnails
- "No results" → Alternative suggestions + contact CTA

### Search Result Page
```
┌─────────────────────────────────────────────────────────────┐
│ [Search: "diwali gifts under 500"]                      🔍 │
│                                                             │
│ 23 results found                                           │
│                                                             │
│ Filters: [Occasion] [Budget] [Category] [For]              │
│                                                             │
│ [Product Card] [Product Card] [Product Card]                │
│ [Product Card] [Product Card] [Product Card]                │
│                                                             │
│ "Not finding what you need? [Let us curate for you ▸]"     │
└─────────────────────────────────────────────────────────────┘
```

---

## 9. 404 & Error Pages

### 404 Page
```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│    🙈                                                       │
│                                                             │
│    "This page seems to have been gifted elsewhere."        │
│                                                             │
│    Let's get you back on track:                             │
│    • [Browse Gifts ▸]                                       │
│    • [Explore Solutions ▸]                                  │
│    • [Go Home ▸]                                            │
│                                                             │
│    Or search: [_______________] 🔍                          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Error Page (500)
```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│    "Something went wrong while wrapping your gift."        │
│                                                             │
│    Our team has been notified and will fix it shortly.     │
│                                                             │
│    In the meantime:                                         │
│    • [Go Back ▸]                                            │
│    • [Contact Support ▸]                                    │
│    • [Go Home ▸]                                            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 10. Mobile-First IA Considerations

| Desktop IA | Mobile Adaptation |
|------------|-------------------|
| Mega menu (4 columns) | Accordion menu with collapsible sections |
| Filter sidebar | Filter drawer (bottom sheet) |
| Product grid (3-4 columns) | Product list (1-2 columns) |
| Side-by-side PDP layout | Stacked layout (images first, details below) |
| Multi-step program wizard | Stepped vertical form with progress bar |
| Dashboard widgets | Single-column scrollable feed |
| Footer (6 columns) | Footer (2-column stacked) |

---

*This Information Architecture defines the complete structure of the UVACAS platform. Every page has a defined purpose, target audience, conversion goal, and SEO strategy. Implementation teams should use this as the authoritative reference for what pages to build and why.*
