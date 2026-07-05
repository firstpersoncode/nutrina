import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "./index";
import { admins, blogs, customers, pages, products, promos, siteConfig } from "./schema";
import { blogCode, pageCode, productCode } from "./codes";

/**
 * Seed baseline data. Run with: yarn db:seed
 * Requires DATABASE_URL pointing at a Neon (or Neon-proxy) Postgres.
 */
async function main() {
  console.log("Seeding…");

  const passwordHash = await bcrypt.hash("admin123", 10);
  const [admin] = await db
    .insert(admins)
    .values({
      name: "Super Admin",
      username: "admin",
      password: passwordHash,
      accessLevel: 9,
    })
    .onConflictDoNothing({ target: admins.username })
    .returning();

  const adminId = admin?.id;
  console.log("admin:", admin?.username ?? "(already exists)");

  await db
    .insert(customers)
    .values([
      { name: "Andi Wijaya", email: "andi@example.com", phone: "+628111111111", createdBy: adminId },
      { name: "Budi Santoso", email: "budi@example.com", phone: "+628122222222", createdBy: adminId },
      { name: "Citra Lestari", email: "citra@example.com", phone: "+628133333333", createdBy: adminId },
    ])
    .onConflictDoNothing();

  // Promo (with template content).
  const [promo] = await db
    .insert(promos)
    .values({
      code: "SUMMER10",
      title: "Summer kick-off — 10% off",
      status: "active",
      labels: ["seasonal"],
      description: "Start your healthy-eating streak with 10% off.",
      template: "promo-detail",
      content: {
        pitch: "Fresh season, fresh plate. Get 10% off automatically — no code entry needed.",
        steps: [
          { text: "Pick a meal that carries this promo." },
          { text: "Place your order — the discount applies automatically." },
          { text: "Enjoy. That's it." },
        ],
        terms: [
          { text: "Valid while the promo is active." },
          { text: "One promo per product." },
          { text: "Cannot be exchanged for cash." },
        ],
      },
      createdBy: adminId,
    })
    .onConflictDoNothing({ target: promos.code })
    .returning({ id: promos.id });
  const promoId =
    promo?.id ??
    (await db.query.promos.findFirst({ where: eq(promos.code, "SUMMER10") }))?.id;

  // Products (upsert by title so re-runs fill in template content).
  const seedProducts = [
    {
      title: "Green Detox Bowl",
      status: "active" as const,
      price: 55000,
      labels: ["vegan", "detox"],
      description: "A crisp, refreshing bowl to reset your day.",
      template: "product-detail",
      promoId: promoId ?? null,
      content: {
        highlights: [
          { text: "100% plant-based, cooked fresh daily" },
          { text: "High fiber, low calorie" },
          { text: "No added sugar or preservatives" },
        ],
        ingredients: "Kale, spinach, quinoa, avocado, cherry tomato, lemon dressing",
        nutrition: [
          { label: "Calories", value: "380 kcal" },
          { label: "Protein", value: "14 g" },
          { label: "Fiber", value: "11 g" },
        ],
        note: "Best enjoyed within 24 hours of delivery.",
      },
    },
    {
      title: "Protein Power Meal",
      status: "active" as const,
      price: 75000,
      labels: ["high-protein"],
      description: "Grilled chicken and grains for training days.",
      template: "product-detail",
      promoId: null,
      content: {
        highlights: [
          { text: "38 g protein per serving" },
          { text: "Grilled, never fried" },
          { text: "Balanced macros designed by nutritionists" },
        ],
        ingredients: "Grilled chicken breast, brown rice, broccoli, edamame, sesame glaze",
        nutrition: [
          { label: "Calories", value: "520 kcal" },
          { label: "Protein", value: "38 g" },
          { label: "Carbs", value: "45 g" },
        ],
        note: "Reheat 2 minutes before serving.",
      },
    },
  ];
  for (const p of seedProducts) {
    const rows = await db.select().from(products).where(eq(products.title, p.title));
    if (rows.length === 0) {
      await db.insert(products).values({ ...p, code: productCode(), createdBy: adminId });
      continue;
    }
    // Heal every duplicate from older seed runs, not just the first row.
    for (const existing of rows) {
      await db
        .update(products)
        .set({
          description: existing.description ?? p.description,
          template: p.template,
          content: p.content,
          promoId: existing.promoId ?? p.promoId,
        })
        .where(eq(products.id, existing.id));
    }
  }

  // Blog (with template content).
  const existingBlog = await db.query.blogs.findFirst({
    where: eq(blogs.slug, "eating-well-basics"),
  });
  if (!existingBlog) {
    await db.insert(blogs).values({
      code: blogCode(),
      slug: "eating-well-basics",
      title: "Eating well, the simple way",
      template: "blog-post",
      status: "published",
      publishedAt: new Date(),
      labels: ["basics"],
      description: "Three small habits that beat any strict diet.",
      content: {
        intro:
          "Forget strict diets. Consistent, balanced meals beat willpower every time — here are the three habits we build every menu around.",
        sections: [
          {
            heading: "Half your plate is plants",
            body: "Vegetables first, then protein, then grains. The order matters less than the ratio.",
          },
          {
            heading: "Protein at every meal",
            body: "It keeps you full and preserves muscle — aim for a palm-sized portion.",
          },
          {
            heading: "Eat on a schedule",
            body: "Regular meal times regulate appetite better than any calorie app.",
          },
        ],
        takeaway: "Consistency over perfection — every single day.",
      },
    });
  }

  // NOTE: the header dropdown already renders an "All {label}" item linking to
  // the parent href — children should only hold the extra links.
  const DEFAULT_NAVIGATIONS = [
    { label: "About", href: "/about", children: [] },
    {
      label: "Products",
      href: "/products",
      children: [
        { label: "Vegan", href: "/products?labels=vegan" },
        { label: "High-protein", href: "/products?labels=high-protein" },
        { label: "Detox", href: "/products?labels=detox" },
      ],
    },
    {
      label: "Promo",
      href: "/promo",
      children: [{ label: "Summer kick-off — 10% off", href: "/promo/SUMMER10" }],
    },
    { label: "Blog", href: "/blog", children: [] },
    { label: "Contact", href: "/contact", children: [] },
  ];
  const DEFAULT_FOOTER_LINKS = [
    {
      title: "Explore",
      links: [
        { label: "Products", href: "/products" },
        { label: "Promo", href: "/promo" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "Contact", href: "/contact" },
      ],
    },
    { title: "Articles", links: [{ label: "Blog", href: "/blog" }] },
  ];
  await db
    .insert(siteConfig)
    .values({
      id: 1,
      companyName: "Nutrina",
      navigations: DEFAULT_NAVIGATIONS,
      footerLinks: DEFAULT_FOOTER_LINKS,
      footerText: "Healthy meals, delivered fresh to your door.",
    })
    .onConflictDoNothing({ target: siteConfig.id });
  // Heal an existing row that predates the branding refactor.
  const [cfg] = await db.select().from(siteConfig).where(eq(siteConfig.id, 1));
  if (cfg && cfg.navigations.length === 0) {
    await db
      .update(siteConfig)
      .set({
        navigations: DEFAULT_NAVIGATIONS,
        footerLinks: cfg.footerLinks.length ? cfg.footerLinks : DEFAULT_FOOTER_LINKS,
        footerText: cfg.footerText ?? "Healthy meals, delivered fresh to your door.",
      })
      .where(eq(siteConfig.id, 1));
  }

  // Default CMS pages (published, editable in CMS > Pages).
  const now = new Date();
  await db
    .insert(pages)
    .values([
      {
        code: pageCode(),
        slug: "home",
        title: "Home",
        template: "page-home",
        status: "published",
        publishedAt: now,
        content: {
          hero: {
            title: "Eat well. Live well.",
            subtitle: "Fresh, healthy meals crafted by nutritionists — delivered to your door.",
            primaryCta: "Browse products",
            secondaryCta: "See promos",
          },
          mission: {
            title: "Our mission",
            text: "Healthy eating, made effortless — balanced meals on your schedule.",
          },
          promosTitle: "Deals & promos",
          featuredPromos: { __entity: "promos", codes: [] },
          productsTitle: "Featured products",
          featuredProducts: { __entity: "products", codes: [] },
        },
        createdBy: adminId,
      },
      {
        code: pageCode(),
        slug: "about",
        title: "About",
        template: "page-about",
        status: "published",
        publishedAt: now,
        content: {
          title: "About Nutrina",
          tagline: "Healthy food, zero hassle.",
          story: "We design balanced meals, source quality ingredients, and deliver on your schedule.",
          values: [
            { title: "Fresh", text: "Cooked daily, never frozen." },
            { title: "Balanced", text: "Designed by nutritionists." },
            { title: "On time", text: "Delivered to your door, every day." },
          ],
          ctaLabel: "Browse products",
        },
        createdBy: adminId,
      },
      {
        code: pageCode(),
        slug: "contact",
        title: "Contact",
        template: "page-contact",
        status: "published",
        publishedAt: now,
        content: {
          title: "Talk to us",
          tagline: "Questions, orders, or feedback — we reply fast on WhatsApp.",
          waLink: "https://wa.me/6281392643621",
          waLabel: "Chat on WhatsApp",
        },
        createdBy: adminId,
      },
      {
        code: pageCode(),
        slug: "products",
        title: "Products",
        template: "page-products",
        status: "published",
        publishedAt: now,
        content: {
          title: "Products",
          tagline: "Balanced meals, ready when you are.",
          featuredTitle: "Popular right now",
          featured: { __entity: "products", codes: [] },
        },
        createdBy: adminId,
      },
      {
        code: pageCode(),
        slug: "blog",
        title: "Blog",
        template: "page-blog",
        status: "published",
        publishedAt: now,
        content: {
          title: "Blog",
          tagline: "Short reads on eating well.",
          featuredTitle: "Editor's picks",
          featured: { __entity: "blogs", codes: [] },
        },
        createdBy: adminId,
      },
      {
        code: pageCode(),
        slug: "promo",
        title: "Promo",
        template: "page-promo",
        status: "published",
        publishedAt: now,
        content: {
          title: "Promos",
          tagline: "Current deals — applied automatically at checkout.",
          featuredTitle: "Don't miss these",
          featured: { __entity: "promos", codes: [] },
        },
        createdBy: adminId,
      },
    ])
    .onConflictDoNothing({ target: pages.slug });

  // Fill empty featured-entity codes on the seeded CMS pages.
  const productRows = await db
    .select({ code: products.code, title: products.title })
    .from(products);
  const productCodes = seedProducts
    .map((p) => productRows.find((r) => r.title === p.title)?.code)
    .filter((c): c is string => !!c);
  const blogRow = await db.query.blogs.findFirst({
    where: eq(blogs.slug, "eating-well-basics"),
  });

  const featuredFills: Record<string, Record<string, string[]>> = {
    home: { featuredProducts: productCodes, featuredPromos: ["SUMMER10"] },
    products: { featured: productCodes },
    promo: { featured: ["SUMMER10"] },
    blog: { featured: blogRow?.code ? [blogRow.code] : [] },
  };
  for (const [slug, fills] of Object.entries(featuredFills)) {
    const page = await db.query.pages.findFirst({ where: eq(pages.slug, slug) });
    if (!page) continue;
    const content = { ...(page.content as Record<string, unknown>) };
    let changed = false;
    for (const [key, codes] of Object.entries(fills)) {
      const ref = content[key] as { __entity?: string; codes?: string[] } | undefined;
      if (ref && ref.__entity && (ref.codes?.length ?? 0) === 0 && codes.length) {
        content[key] = { ...ref, codes };
        changed = true;
      }
    }
    if (changed) await db.update(pages).set({ content }).where(eq(pages.id, page.id));
  }

  console.log("Done.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
