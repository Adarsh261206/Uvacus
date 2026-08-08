import bcrypt from "bcryptjs";
import { prisma } from "../src/client.js";

const companyId = "00000000-0000-0000-0000-000000000001";
const companySlug = "uvacas";

const categoriesData = [
  { name: "Welcome Kits", slug: "welcome-kits", sortOrder: 1 },
  { name: "Premium", slug: "premium", sortOrder: 2 },
  { name: "Eco-Friendly", slug: "eco-friendly", sortOrder: 3 },
  { name: "Wellness", slug: "wellness", sortOrder: 4 },
  { name: "Merchandise", slug: "merchandise", sortOrder: 5 },
  { name: "Tech", slug: "tech", sortOrder: 6 },
  { name: "Celebrations", slug: "celebrations", sortOrder: 7 },
  { name: "Hampers", slug: "hampers", sortOrder: 8 },
  { name: "Uncategorized", slug: "uncategorized", sortOrder: 99 },
];

interface ProductSeed {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  basePrice: number;
  compareAtPrice: number | null;
  categorySlug: string;
  imageFilename: string;
  features: string[];
  specs: Record<string, string>;
  minOrder: number;
  variants: { name: string; sku: string; price: number; stock: number }[];
}

const productsData: ProductSeed[] = [
  {
    name: "Elevate Kit",
    slug: "elevate-kit",
    description:
      "A premium professional development kit designed to inspire growth and excellence. Curated for high-potential employees, this kit includes a luxury journal, motivational books, premium writing instruments, and curated wellness essentials. Each item is selected to foster creativity, productivity, and personal growth. The sleek, modern packaging makes it an ideal recognition gift for top performers, leadership program participants, or as a milestone celebration present.",
    shortDescription: "Premium professional growth and recognition kit for high-potential employees",
    basePrice: 2999,
    compareAtPrice: 3999,
    categorySlug: "premium",
    imageFilename: "Elevate kit.jpeg",
    features: [
      "Hardbound premium leather journal with 200 GSM pages",
      "Curated personal development book by leading author",
      "Luxury ballpoint pen with gift box (ink colour: blue)",
      "Aromatherapy soy candle for focused work sessions",
      "Premium stainless steel insulated bottle (500 ml)",
      "Mindfulness affirmation cards (set of 15)",
      "Personalized message card with company branding",
      "Eco-friendly premium gift box with magnetic closure",
    ],
    specs: {
      "Items Included": "8",
      "Journal Size": "A5 (21×15 cm)",
      "Bottle Capacity": "500 ml",
      "Candle Burn Time": "40 hours",
      "Packaging": "Magnetic-lid rigid box with foam insert",
      "Weight": "1.8 kg",
    },
    minOrder: 5,
    variants: [
      { name: "Standard", sku: "ELEVATE_STD", price: 2999, stock: 50 },
      { name: "Executive (with leather bag)", sku: "ELEVATE_EXEC", price: 4999, stock: 25 },
    ],
  },
  {
    name: "Essential Welcome Kit",
    slug: "essential-welcome-kit",
    description:
      "Make every new hire feel valued from day one with our thoughtfully designed Essential Welcome Kit. This comprehensive onboarding package includes everything a new employee needs to settle in comfortably — from branded office essentials to practical desk accessories. The kit reflects your company culture and creates a memorable first impression that sets the tone for a great employee experience. Each item is carefully chosen to be both functional and meaningful, reinforcing your brand values from the very first day.",
    shortDescription: "Complete new hire onboarding kit with branded office essentials",
    basePrice: 1499,
    compareAtPrice: null,
    categorySlug: "welcome-kits",
    imageFilename: "Essential Welcome kit.jpeg",
    features: [
      "Branded canvas tote bag with reinforced stitching",
      "Premium A5 notebook with hardcover and ribbon bookmark",
      "Branded metal ballpoint pen with smooth ink flow",
      "Stainless steel coffee mug with thermal insulation (350 ml)",
      "Desktop organiser with phone stand and pen holder",
      "Branded lanyard with detachable ID card holder",
      "Company welcome guide booklet with team introduction",
      "Personalized welcome letter from leadership team",
    ],
    specs: {
      "Items Included": "8",
      "Bag Material": "Heavy-duty 100% cotton canvas",
      "Mug Capacity": "350 ml",
      "Notebook Pages": "192 pages (ruled)",
      "Customization": "Full logo printing on bag, notebook, mug, lanyard",
      "Weight": "1.2 kg",
    },
    minOrder: 10,
    variants: [
      { name: "Standard", sku: "WELCOME_STD", price: 1499, stock: 100 },
      { name: "Premium (with backpack)", sku: "WELCOME_PREM", price: 2499, stock: 50 },
    ],
  },
  {
    name: "Joining Kit",
    slug: "joining-kit",
    description:
      "A warm welcome awaits with our specially curated Joining Kit, designed to make new team members feel immediately connected and equipped. This starter pack combines practical office necessities with thoughtful touches that communicate your organisation's commitment to employee wellbeing. From ergonomic desk tools to hydration essentials and team connection prompts, every element serves a purpose. The kit is fully customizable with your brand colours, logo, and a personalised welcome note from the department head.",
    shortDescription: "Warm employee starter pack with practical office essentials",
    basePrice: 1199,
    compareAtPrice: 1499,
    categorySlug: "welcome-kits",
    imageFilename: "Joining kits pics.jpeg",
    features: [
      "Branded fabric laptop sleeve (fits up to 15.6 inch)",
      "Wireless mouse with USB receiver (silent click)",
      "Hardbound dotted journal for notes and sketches",
      "Branded ceramic mug with minimalist design (300 ml)",
      "USB desk fan with adjustable speed settings",
      "Plantable seed paper bookmark — grow your own basil",
      "Team connection card with QR code to join channels",
      "Premium packaging with tissue paper and ribbon",
    ],
    specs: {
      "Items Included": "8",
      "Laptop Sleeve": "15.6 inch, neoprene padded",
      "Mouse Battery Life": "12 months (1×AA included)",
      "Journal": "A5 dotted, 160 pages",
      "Customization": "Logo on sleeve, mug, mouse, packaging",
      "Weight": "1.0 kg",
    },
    minOrder: 15,
    variants: [
      { name: "Standard", sku: "JOINING_STD", price: 1199, stock: 100 },
      { name: "Tech Plus (with power bank)", sku: "JOINING_TECH", price: 1999, stock: 40 },
    ],
  },
  {
    name: "Sustainable Executive Kit",
    slug: "sustainable-executive-kit",
    description:
      "A premium eco-conscious gifting solution for the environmentally responsible organisation. The Sustainable Executive Kit combines luxury with sustainability, featuring products made from bamboo, recycled materials, organic cotton, and other earth-friendly resources. Perfect for ESG-focused companies, green initiatives, or client gifts that communicate your commitment to the planet. Every component is biodegradable, recyclable, or reusable — without compromising on elegance or quality. The kit arrives in a beautiful bamboo box that can be repurposed as a desk organiser.",
    shortDescription: "Luxury eco-friendly executive gift set with bamboo and organic materials",
    basePrice: 2499,
    compareAtPrice: 3199,
    categorySlug: "eco-friendly",
    imageFilename: "Sustainable kit executive.jpeg",
    features: [
      "Handcrafted bamboo watch with natural wood grain dial",
      "Recycled ocean plastic ballpoint pen with smooth refill",
      "Organic cotton branded tote bag (medium, 40×38 cm)",
      "Bamboo fiber desk organiser with 4 compartments",
      "Stainless steel reusable straw set with cleaning brush",
      "Beeswax food wraps (set of 3, assorted sizes)",
      "Plantable seed card — grows into tulsi plant",
      "Bamboo gift box with sliding lid, reusable as storage",
    ],
    specs: {
      "Items Included": "8",
      "Watch Material": "Bamboo + Mineral Glass",
      "Pen Material": "Recycled Ocean Plastic",
      "Bag Material": "GOTS Certified Organic Cotton",
      "Packaging": "Reusable bamboo box with sliding lid",
      "Weight": "1.5 kg",
      "Carbon Footprint": "Net-zero (offset via reforestation)",
    },
    minOrder: 5,
    variants: [
      { name: "Standard", sku: "SUSTAINABLE_STD", price: 2499, stock: 40 },
      { name: "Premium (with bamboo bluetooth speaker)", sku: "SUSTAINABLE_PREM", price: 4499, stock: 20 },
    ],
  },
  {
    name: "Luxury Tech Kit",
    slug: "luxury-tech-kit",
    description:
      "The ultimate tech gifting experience for C-suite executives and key stakeholders. The Luxury Tech Kit features premium smart accessories, high-end audio equipment, and cutting-edge gadgets, all presented in a sophisticated leather-grain gift box. From noise-cancelling earbuds to a wireless charging hub with premium finish, every item reflects a commitment to quality and innovation. Ideal for top-tier client relationships, partner appreciation, or rewarding senior leadership.",
    shortDescription: "Ultimate premium smart accessories for C-suite and VIP gifting",
    basePrice: 8499,
    compareAtPrice: 10999,
    categorySlug: "premium",
    imageFilename: "Tech kit-luxury.jpeg",
    features: [
      "Premium wireless earbuds with active noise cancellation",
      "15W triple-device wireless charging pad (phone + watch + buds)",
      "Premium metal USB-C hub with 7 ports (HDMI, USB-A, SD, PD)",
      "Slim 10000 mAh power bank with digital display and USB-C PD",
      "Branded premium metal stylus with magnetic attachment",
      "Braided nylon charging cable set (USB-C + Lightning, 1.2m each)",
      "Cable management leather pouch with magnetic closure",
      "Premium leather-grain rigid gift box with foam cutout insert",
    ],
    specs: {
      "Items Included": "8",
      "Earbuds": "ANC, 30hr battery, IPX5",
      "Charger": "15W Qi triple pad",
      "Power Bank": "10000 mAh, 20W PD",
      "Hub Ports": "7 (HDMI 4K, USB-A×3, USB-C PD, SD, 3.5mm)",
      "Packaging": "Leather-texture rigid box with magnetic flap",
      "Weight": "1.2 kg",
      "Warranty": "1 year on electronics",
    },
    minOrder: 2,
    variants: [
      { name: "Standard", sku: "LUXTECH_STD", price: 8499, stock: 20 },
      { name: "Pro (with smartwatch)", sku: "LUXTECH_PRO", price: 14999, stock: 10 },
    ],
  },
  {
    name: "The Go-To Kit",
    slug: "the-go-to-kit",
    description:
      "The everyday essential kit that every professional needs. Perfect for client meetings, conference swag, team offsites, and corporate events. The Go-To Kit combines the most useful desk and travel accessories into one compact, beautifully packaged set. From a premium name card holder to a sleek power bank, these are items your recipients will reach for every single day. Each piece carries your brand with subtle elegance, ensuring your company stays top-of-mind.",
    shortDescription: "Versatile everyday professional essentials kit for events and teams",
    basePrice: 999,
    compareAtPrice: null,
    categorySlug: "merchandise",
    imageFilename: "The go to kit.jpeg",
    features: [
      "A5 leatherette notebook with pen loop and elastic closure",
      "Branded metal ballpoint pen with twist mechanism",
      "Premium name card holder (aluminium, holds 15 cards)",
      "Keychain multitool with bottle opener and screwdriver bits",
      "Tech cleaning cloth with microfiber (15×15 cm)",
      "Compact umbrella with auto open/close and wind resistance",
      "Branded drawstring backpack (polyester, lightweight)",
      "Signature gift box with handle — no wrapping needed",
    ],
    specs: {
      "Items Included": "8",
      "Notebook": "A5 leatherette, 128 pages",
      "Card Holder": "Brushed aluminium, 15 cards capacity",
      "Umbrella": "Auto open/close, windproof frame",
      "Weight": "0.9 kg",
      "Packaging": "Handle gift box, ready to present",
    },
    minOrder: 20,
    variants: [
      { name: "Standard", sku: "GOTO_STD", price: 999, stock: 200 },
      { name: "Event Special (with power bank)", sku: "GOTO_EVENT", price: 1799, stock: 100 },
    ],
  },
  {
    name: "The Legacy Kit",
    slug: "the-legacy-kit",
    description:
      "A distinguished gift collection for celebrating career milestones, retirement, long service awards, and legacy recognition. The Legacy Kit is crafted with heirloom-quality items that convey deep respect and gratitude. Each piece is selected for its enduring value — a premium watch, a leather-bound journal, a solid brass paperweight, and other timeless treasures. Presented in a handcrafted wooden chest, this kit becomes a keepsake that honours years of dedication and contribution.",
    shortDescription: "Heirloom-quality milestone recognition gift with wooden chest",
    basePrice: 6999,
    compareAtPrice: 8999,
    categorySlug: "premium",
    imageFilename: "The legacy kit.jpeg",
    features: [
      "Premium analogue watch with stainless steel mesh strap",
      "Full-grain leather A5 journal with refillable pages",
      "Solid brass engraved paperweight with custom message",
      "Luxury fountain pen with ink converter and bottled ink",
      "Leather card holder wallet with RFID blocking (holds 8 cards)",
      "Personalized wooden plaque with name and years of service",
      "Handcrafted sheesham wood chest with brass hinges and lock",
      "Presentation folder with company history booklet",
    ],
    specs: {
      "Items Included": "8",
      "Watch": "Japanese quartz, sapphire crystal, 5ATM water resistant",
      "Journal": "Full-grain leather, A5, 240 refillable pages",
      "Pen": "Fountain pen with iridium nib, includes ink bottle",
      "Chest": "Sheesham wood, 35×25×12 cm, brass fittings",
      "Engraving": "Custom text on paperweight and plaque",
      "Weight": "3.5 kg",
    },
    minOrder: 1,
    variants: [
      { name: "Standard", sku: "LEGACY_STD", price: 6999, stock: 15 },
      { name: "Diamond Edition (with gold-plated watch)", sku: "LEGACY_DIAMOND", price: 14999, stock: 5 },
    ],
  },
  {
    name: "The Master Kit",
    slug: "the-master-kit",
    description:
      "Our most comprehensive corporate gifting solution — the Master Kit is an all-in-one premium collection designed for top-tier client relationships, strategic partner appreciation, and VIP stakeholder engagement. This flagship kit combines every category of premium corporate gift into one extraordinary package: executive accessories, smart tech, wellness products, gourmet treats, and branded merchandise. Each item is independently wrapped within a masterfully designed multi-layered gift box that unfolds to reveal an unforgettable unboxing experience.",
    shortDescription: "Flagship all-in-one premium gifting experience with multi-layered packaging",
    basePrice: 4999,
    compareAtPrice: 6499,
    categorySlug: "premium",
    imageFilename: "The master kit.jpeg",
    features: [
      "Premium metal business card holder with laser engraving",
      "15W wireless charging pad with LED indicator",
      "Branded premium leather passport holder with RFID blocking",
      "Gourmet Belgian chocolate box (12 pieces, assorted)",
      "Mindfulness journal with guided prompts and daily tracker",
      "Premium branded cotton t-shirt (combed cotton, 180 GSM)",
      "Aromatherapy essential oil diffuser with 3 oils",
      "Multi-layer magnetic gift box with ribbon unveiling system",
      "Personalized thank you card with envelope",
    ],
    specs: {
      "Items Included": "9",
      "Charger": "15W Qi wireless, universal compatibility",
      "Chocolates": "12 pcs Belgian dark/milk/white assortment",
      "T-Shirt": "Combed cotton 180 GSM, sizes S-3XL",
      "Packaging": "Multi-layer magnetic box with ribbon unveil",
      "Weight": "2.2 kg",
      "Customization": "Logo on charger, card holder, journal, t-shirt, box",
    },
    minOrder: 3,
    variants: [
      { name: "Standard", sku: "MASTER_STD", price: 4999, stock: 30 },
      { name: "Executive (with watch)", sku: "MASTER_EXEC", price: 8999, stock: 15 },
    ],
  },
  {
    name: "The Swag Kit",
    slug: "the-swag-kit",
    description:
      "The ultimate brand merchandise collection designed for maximum visibility and team spirit. The Swag Kit is packed with high-quality, everyday-use items that your employees and partners will love to use and show off. From premium apparel to functional accessories, every piece carries your brand with style. Ideal for company stores, event gifting, welcome packages, or as a reward in employee recognition programs. The kit creates walking brand ambassadors — your logo gets seen everywhere your team goes.",
    shortDescription: "Complete branded merchandise collection for team spirit and brand visibility",
    basePrice: 1799,
    compareAtPrice: 2199,
    categorySlug: "merchandise",
    imageFilename: "The swag kit.jpeg",
    features: [
      "Premium unisex hoodie (fleece lined, 320 GSM, front pouch pocket)",
      "Twill cap with curved brim and adjustable strap (one size fits most)",
      "Branded stainless steel vacuum flask (750 ml, hot/cold 12hrs)",
      "Canvas backpack with laptop compartment (fits 15.6 inch)",
      "Branded tech pouch with multiple compartments and cable pass-through",
      "Premium cotton socks (set of 2, assorted patterns)",
      "Branded sticker sheet (10 designs, weatherproof vinyl)",
      "Custom branded gift box with window display and handle",
    ],
    specs: {
      "Items Included": "8",
      "Hoodie": "320 GSM fleece, unisex S-3XL, front pouch",
      "Flask": "750 ml double-wall vacuum, 12hr temp retention",
      "Backpack": "Canvas, 25L, padded laptop compartment 15.6″",
      "Customization": "Full embroidery/print on hoodie, cap, backpack, pouch",
      "Weight": "2.0 kg",
    },
    minOrder: 10,
    variants: [
      { name: "Standard", sku: "SWAG_STD", price: 1799, stock: 100 },
      { name: "Premium (with jacket instead of hoodie)", sku: "SWAG_PREM", price: 3499, stock: 40 },
    ],
  },
  {
    name: "The Tech Kit",
    slug: "the-tech-kit",
    description:
      "A thoughtfully curated collection of essential tech accessories designed for the modern workplace. The Tech Kit equips your team with everything they need to stay productive, connected, and organised — whether they are in the office, working remotely, or travelling. From high-speed charging solutions to ergonomic accessories and smart organisation tools, this kit covers all the digital workspace essentials. Perfect for tech companies, IT teams, or as a practical gift that supports daily productivity.",
    shortDescription: "Essential workplace tech accessories for productivity anywhere",
    basePrice: 2199,
    compareAtPrice: null,
    categorySlug: "tech",
    imageFilename: "The tech kit.jpeg",
    features: [
      "65W GaN fast charger with 3 ports (2×USB-C, 1×USB-A)",
      "10000 mAh magnetic wireless power bank with kickstand",
      "Adjustable aluminium laptop stand (fits 10-17 inch, foldable)",
      "Braided USB-C to USB-C cable (1.8m, 100W PD support)",
      "Memory foam wrist rest with gel cooling (full size keyboard)",
      "Webcam privacy cover (ultra-slim slider, universal fit)",
      "Cable tie set (5 pieces, silicone, assorted colours, reusable)",
      "Sleek tech organiser case with padded compartments",
    ],
    specs: {
      "Items Included": "8",
      "Charger": "65W GaN, 2×USB-C (65W) + USB-A (18W), foldable prongs",
      "Power Bank": "10000 mAh, 15W magnetic wireless, 20W wired PD",
      "Laptop Stand": "Aluminium alloy, foldable, holds up to 5 kg",
      "Cable": "USB-C to USB-C, 1.8m, 100W PD, braided nylon",
      "Case": "Nylon tech organiser, 25×18×5 cm",
      "Weight": "1.1 kg",
    },
    minOrder: 10,
    variants: [
      { name: "Standard", sku: "TECHKIT_STD", price: 2199, stock: 75 },
      { name: "Pro (with wireless earbuds)", sku: "TECHKIT_PRO", price: 4999, stock: 30 },
    ],
  },
  {
    name: "Work From Home Kit",
    slug: "work-from-home-kit",
    description:
      "Support your remote and hybrid teams with our comprehensive Work From Home Kit, designed to enhance the home office experience. This kit addresses the key challenges of working remotely — from ergonomic comfort to ambient focus, hydration, and personal wellbeing. Each item has been selected based on feedback from remote workers to ensure maximum utility and comfort. Show your distributed team that they are valued and supported, no matter where they work. The kit ships in a compact box that fits through standard mail slots.",
    shortDescription: "Complete remote work essentials kit for productive home offices",
    basePrice: 2599,
    compareAtPrice: 3299,
    categorySlug: "wellness",
    imageFilename: "Work from home kit.jpeg",
    features: [
      "Adjustable laptop riser with 6-angle settings (aluminium alloy)",
      "Bluetooth ergonomic vertical mouse (6 buttons, USB-C rechargeable)",
      "LED desk lamp with 3 colour temperatures and 5 brightness levels",
      "Noise-reducing focus headphones (over-ear, 20hr battery, foldable)",
      "Premium insulated food jar (500 ml, keeps hot/cold 6 hours)",
      "Linen blend branded face mask set (3 pack, washable, breathable)",
      "Mini desk plant in ceramic pot (low maintenance succulent)",
      "Curated playlist card for focused work sessions (QR code access)",
    ],
    specs: {
      "Items Included": "8",
      "Laptop Riser": "Aluminium, 6-angle, holds 8 kg, foldable",
      "Mouse": "Vertical ergonomic, BT 5.0, USB-C, 1600 DPI",
      "Lamp": "LED 5W, touch control, USB-C powered, 3 colour modes",
      "Headphones": "Over-ear, 20hr battery, 3.5mm + BT, foldable",
      "Food Jar": "500 ml, double-wall vacuum, stainless steel",
      "Weight": "1.6 kg",
    },
    minOrder: 8,
    variants: [
      { name: "Standard", sku: "WFH_STD", price: 2599, stock: 60 },
      { name: "Premium (with standing desk mat)", sku: "WFH_PREM", price: 4499, stock: 25 },
    ],
  },
];

async function main() {
  console.log("🌱 Seeding UVACAS database...\n");

  const existingCompany = await prisma.companies.findUnique({ where: { id: companyId } });
  if (!existingCompany) {
    await prisma.companies.create({
      data: { id: companyId, name: "UVACAS Corp", slug: companySlug, is_active: true },
    });
    console.log("  ✅ Company created");
  } else {
    console.log("  ℹ️  Company already exists");
  }

  const adminEmail = "admin@uvacas.com";
  const existingAdmin = await prisma.users.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash("admin123", 12);
    const adminUser = await prisma.users.create({
      data: {
        email: adminEmail,
        password_hash: passwordHash,
        role: "SUPER_ADMIN",
        is_active: true,
      },
    });
    await prisma.company_members.create({
      data: { user_id: adminUser.id, company_id: companyId, role: "SUPER_ADMIN" },
    });
    console.log("  ✅ Admin user created (admin@uvacas.com / admin123)");
  } else {
    console.log("  ℹ️  Admin user already exists");
  }

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const existing = await prisma.categories.findFirst({
      where: { company_id: companyId, slug: cat.slug },
    });
    if (existing) {
      categoryMap.set(cat.slug, existing.id);
    } else {
      const created = await prisma.categories.create({
        data: {
          company_id: companyId,
          name: cat.name,
          slug: cat.slug,
          sort_order: cat.sortOrder,
          is_active: true,
        },
      });
      categoryMap.set(cat.slug, created.id);
    }
  }
  console.log(`  ✅ ${categoriesData.length} categories ready`);

  for (const p of productsData) {
    const existing = await prisma.products.findFirst({
      where: { company_id: companyId, slug: p.slug },
    });
    if (existing) {
      console.log(`  ℹ️  Product "${p.name}" already exists, skipping`);
      continue;
    }

    const categoryId = categoryMap.get(p.categorySlug) ?? null;

    const product = await prisma.products.create({
      data: {
        company_id: companyId,
        category_id: categoryId,
        name: p.name,
        slug: p.slug,
        sku: p.slug.toUpperCase().replace(/-/g, "_"),
        description: p.description,
        short_description: p.shortDescription,
        base_price: p.basePrice,
        compare_at_price: p.compareAtPrice,
        features: p.features,
        specs: p.specs,
        min_order: p.minOrder,
        unit: "piece",
        is_active: true,
        sort_order: 0,
      },
    });

    const imagePath = `/images/products/${encodeURIComponent(p.imageFilename)}`;
    const hex = Buffer.from(imagePath).toString("hex").slice(0, 32);
    const media = await prisma.media.upsert({
      where: { file_path: imagePath },
      update: {},
      create: {
        company_id: companyId,
        module: "products",
        original_filename: p.imageFilename,
        file_path: imagePath,
        mime_type: "image/jpeg",
        size_bytes: 0,
        sha256_hash: hex,
        alt_text: p.name,
      },
    });
    await prisma.product_images.create({
      data: {
        product_id: product.id,
        media_id: media.id,
        sort_order: 0,
        is_primary: true,
      },
    });

    for (let i = 0; i < p.variants.length; i++) {
      const v = p.variants[i];
      await prisma.product_variants.create({
        data: {
          product_id: product.id,
          sku: v.sku,
          name: v.name,
          price: v.price,
          stock: v.stock,
          is_active: true,
          sort_order: i,
        },
      });
    }

    console.log(`  ✅ Product "${p.name}" created`);
  }

  console.log("\n🎉 Seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
