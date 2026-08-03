import 'dotenv/config';
import { randomInt } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { db } from './index';
import {
  admins,
  blogs,
  configs,
  CONFIG_KEYS,
  features,
  pages,
  products,
  promos,
  siteConfigDefaults,
  type SiteConfigValue,
} from './schema';

/**
 * Seed demo CONTENT: products, promos, site config, blogs, and CMS pages.
 * Idempotent — safe to re-run (upserts by code/slug/title). Run with:
 *   yarn db:seed-content
 */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function genCode(prefix: string): string {
  let body = '';
  for (let i = 0; i < 10; i++) body += ALPHABET[randomInt(ALPHABET.length)];
  return `${prefix}_${body}`;
}

async function main() {
  console.log('Seeding content…');

  const admin = await db.query.admins.findFirst({
    where: eq(admins.username, 'admin'),
  });
  const adminId = admin?.id;

  /* ------------------------------------------------------------- promo */
  await db
    .insert(promos)
    .values({
      code: 'SUMMER10',
      title: 'Summer kick-off — 10% off',
      status: 'active',
      labels: ['seasonal'],
      description: 'Start your healthy-eating streak with 10% off.',
      template: 'promo-detail',
      discountPercent: 10,
      content: {
        pitch:
          'Fresh season, fresh plate. Get 10% off automatically — no code entry needed.',
        steps: [
          { text: 'Pick a meal that carries this promo.' },
          { text: 'Place your order — the discount applies automatically.' },
          { text: "Enjoy. That's it." },
        ],
        terms: [
          { text: 'Valid while the promo is active.' },
          { text: 'One promo per product.' },
          { text: 'Cannot be exchanged for cash.' },
        ],
      },
      createdBy: adminId,
    })
    .onConflictDoNothing({ target: promos.code });
  const promo = await db.query.promos.findFirst({
    where: eq(promos.code, 'SUMMER10'),
  });
  console.log('promo:', promo?.code);

  /* ----------------------------------------------------------- products */
  const seedProducts = [
    {
      title: 'Green Detox Bowl',
      status: 'active' as const,
      price: 55000,
      labels: ['vegan', 'detox'],
      description: 'A crisp, refreshing bowl to reset your day.',
      template: 'product-detail',
      promoId: promo?.id ?? null,
      content: {
        highlights: [
          { text: '100% plant-based, cooked fresh daily' },
          { text: 'High fiber, low calorie' },
          { text: 'No added sugar or preservatives' },
        ],
        ingredients:
          'Kale, spinach, quinoa, avocado, cherry tomato, lemon dressing',
        nutrition: [
          { label: 'Calories', value: '380 kcal' },
          { label: 'Protein', value: '14 g' },
          { label: 'Fiber', value: '11 g' },
        ],
        note: 'Best enjoyed within 24 hours of delivery.',
      },
    },
    {
      title: 'Protein Power Meal',
      status: 'active' as const,
      price: 75000,
      labels: ['high-protein'],
      description: 'Grilled chicken and grains for training days.',
      template: 'product-detail',
      promoId: null,
      content: {
        highlights: [
          { text: '38 g protein per serving' },
          { text: 'Grilled, never fried' },
          { text: 'Balanced macros designed by nutritionists' },
        ],
        ingredients:
          'Grilled chicken breast, brown rice, broccoli, edamame, sesame glaze',
        nutrition: [
          { label: 'Calories', value: '520 kcal' },
          { label: 'Protein', value: '38 g' },
          { label: 'Carbs', value: '45 g' },
        ],
        note: 'Reheat 2 minutes before serving.',
      },
    },
  ];
  const productCodes: string[] = [];
  for (const p of seedProducts) {
    const existing = await db.query.products.findFirst({
      where: eq(products.title, p.title),
    });
    if (existing) {
      await db.update(products).set(p).where(eq(products.id, existing.id));
      if (existing.code) productCodes.push(existing.code);
    } else {
      const code = genCode('PD');
      await db.insert(products).values({ ...p, code, createdBy: adminId });
      productCodes.push(code);
    }
  }
  console.log('products:', productCodes);

  /* --------------------------------------------------------------- blog */
  let blogRow = await db.query.blogs.findFirst({
    where: eq(blogs.slug, 'eating-well-basics'),
  });
  if (!blogRow) {
    [blogRow] = await db
      .insert(blogs)
      .values({
        code: genCode('BL'),
        slug: 'eating-well-basics',
        title: 'Eating well, the simple way',
        template: 'blog-post',
        status: 'published',
        publishedAt: new Date(),
        labels: ['basics'],
        description: 'Three small habits that beat any strict diet.',
        content: {
          intro:
            'Forget strict diets. Consistent, balanced meals beat willpower every time — here are the three habits we build every menu around.',
          sections: [
            {
              heading: 'Half your plate is plants',
              body: 'Vegetables first, then protein, then grains. The order matters less than the ratio.',
            },
            {
              heading: 'Protein at every meal',
              body: 'It keeps you full and preserves muscle — aim for a palm-sized portion.',
            },
            {
              heading: 'Eat on a schedule',
              body: 'Regular meal times regulate appetite better than any calorie app.',
            },
          ],
          takeaway: 'Consistency over perfection — every single day.',
        },
      })
      .returning();
  }
  console.log('blog:', blogRow?.slug);

  /* -------------------------------------------------------- site config */
  // NOTE: the header dropdown auto-adds an "All {label}" item — children only
  // hold the extra links.
  const NAVIGATIONS = [
    { label: 'About', href: '/about', children: [] },
    {
      label: 'Products',
      href: '/products',
      children: [
        { label: 'Vegan', href: '/products?labels=vegan' },
        { label: 'High-protein', href: '/products?labels=high-protein' },
        { label: 'Detox', href: '/products?labels=detox' },
      ],
    },
    {
      label: 'Promo',
      href: '/promo',
      children: [
        { label: 'Summer kick-off — 10% off', href: '/promo/SUMMER10' },
      ],
    },
    { label: 'Blog', href: '/blog', children: [] },
    { label: 'Contact', href: '/contact', children: [] },
  ];
  const FOOTER_LINKS = [
    {
      title: 'Explore',
      links: [
        { label: 'Products', href: '/products' },
        { label: 'Promo', href: '/promo' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About', href: '/about' },
        { label: 'Contact', href: '/contact' },
      ],
    },
    { title: 'Articles', links: [{ label: 'Blog', href: '/blog' }] },
  ];
  // Merge onto whatever's already stored so a re-run never clobbers fields
  // an admin has since edited via the dashboard (logo, languages, secrets, …).
  const [existingSiteConfig] = await db
    .select()
    .from(configs)
    .where(eq(configs.key, CONFIG_KEYS.siteConfig))
    .limit(1);
  const siteConfigValue: SiteConfigValue = {
    ...siteConfigDefaults,
    ...((existingSiteConfig?.value as Partial<SiteConfigValue>) ?? {}),
    companyName: 'Nutrina',
    navigations: NAVIGATIONS,
    footerLinks: FOOTER_LINKS,
    footerText: 'Healthy meals, delivered fresh to your door.',
  };
  await db
    .insert(configs)
    .values({ key: CONFIG_KEYS.siteConfig, value: siteConfigValue })
    .onConflictDoUpdate({
      target: configs.key,
      set: { value: siteConfigValue, updatedAt: new Date() },
    });
  console.log('site config: ok');

  const [existingAdminConfig] = await db
    .select()
    .from(configs)
    .where(eq(configs.key, CONFIG_KEYS.adminConfig))
    .limit(1);
  const adminConfigValue = {
    googleSheetsClientEmail: null,
    googleSheetsPrivateKey: null,
    ...((existingAdminConfig?.value as Record<string, unknown>) ?? {}),
    contactWhatsapp: '+6281234567890',
  };
  await db
    .insert(configs)
    .values({ key: CONFIG_KEYS.adminConfig, value: adminConfigValue })
    .onConflictDoUpdate({
      target: configs.key,
      set: { value: adminConfigValue, updatedAt: new Date() },
    });
  console.log('admin config: ok');

  /* ---------------------------------------------------------- CMS pages */
  const now = new Date();
  const seedPages = [
    {
      slug: 'home',
      title: 'Home',
      template: 'page-home',
      content: {
        hero: {
          title: 'Eat well. Live well.',
          subtitle:
            'Fresh, healthy meals crafted by nutritionists — delivered to your door.',
          primaryCta: 'Browse products',
          secondaryCta: 'See promos',
        },
        mission: {
          title: 'Our mission',
          text: 'Healthy eating, made effortless — balanced meals on your schedule.',
        },
        promosTitle: 'Deals & promos',
        featuredPromos: { __entity: 'promos', codes: ['SUMMER10'] },
        productsTitle: 'Featured products',
        featuredProducts: { __entity: 'products', codes: productCodes },
      },
    },
    {
      slug: 'about',
      title: 'About',
      template: 'page-about',
      content: {
        title: 'About Nutrina',
        tagline: 'Healthy food, zero hassle.',
        story:
          'We design balanced meals, source quality ingredients, and deliver on your schedule.',
        values: [
          { title: 'Fresh', text: 'Cooked daily, never frozen.' },
          { title: 'Balanced', text: 'Designed by nutritionists.' },
          { title: 'On time', text: 'Delivered to your door, every day.' },
        ],
        ctaLabel: 'Browse products',
      },
    },
    {
      slug: 'contact',
      title: 'Contact',
      template: 'page-contact',
      content: {
        title: 'Talk to us',
        tagline: 'Questions, orders, or feedback — we reply fast on WhatsApp.',
        waLink: 'https://wa.me/6281392643621',
        waLabel: 'Chat on WhatsApp',
      },
    },
    {
      slug: 'products',
      title: 'Products',
      template: 'page-products',
      content: {
        title: 'Products',
        tagline: 'Balanced meals, ready when you are.',
        featuredTitle: 'Popular right now',
        featured: { __entity: 'products', codes: productCodes },
      },
    },
    {
      slug: 'promo',
      title: 'Promo',
      template: 'page-promo',
      content: {
        title: 'Promos',
        tagline: 'Current deals — applied automatically at checkout.',
        featuredTitle: "Don't miss these",
        featured: { __entity: 'promos', codes: ['SUMMER10'] },
      },
    },
    {
      slug: 'blog',
      title: 'Blog',
      template: 'page-blog',
      content: {
        title: 'Blog',
        tagline: 'Short reads on eating well.',
        featuredTitle: "Editor's picks",
        featured: {
          __entity: 'blogs',
          codes: blogRow?.code ? [blogRow.code] : [],
        },
      },
    },
    {
      slug: 'search',
      title: 'Search',
      template: 'page-search',
      content: {
        tagline: 'Search result for {q}.',
      },
    },
  ];
  for (const p of seedPages) {
    await db
      .insert(pages)
      .values({
        code: genCode('PG'),
        slug: p.slug,
        title: p.title,
        template: p.template,
        status: 'published',
        publishedAt: now,
        content: p.content,
        createdBy: adminId,
      })
      .onConflictDoNothing({ target: pages.slug });
  }
  console.log('pages:', seedPages.map((p) => p.slug).join(', '));

  /* ---------------------------------------------------------- CMS features */
  const seedFeatures = [
    {
      slug: 'order',
      title: 'Order',
      template: 'feature-order',
      content: {
        title: 'Place Your Order',
        tagline:
          'Choose your plan duration and preferred delivery time. Promos are applied automatically when eligible.',
        ctaLabel: 'Place Order',
        productsPath: '/products',
        authPath: '/f/customer',
        invoicePath: '/f/invoice',
      },
    },
    {
      slug: 'invoice',
      title: 'Invoice',
      template: 'feature-invoice',
      content: {
        featuredTitle: 'Your Invoice',
      },
    },
    {
      slug: 'customer',
      title: 'Customer',
      template: 'feature-customer',
      content: {
        tagLineExistingUser:
          'Tell us who you are and where to deliver. We use your WhatsApp number for order updates and verification. Your info is saved to this device so you can check out faster.',
        tagLineNewUser:
          'Please enter your details below to complete your profile.',
        ctaLabel: 'Save Info',
      },
    },
  ];
  for (const f of seedFeatures) {
    await db
      .insert(features)
      .values({
        code: genCode('FT'),
        slug: f.slug,
        title: f.title,
        template: f.template,
        status: 'published',
        publishedAt: now,
        content: f.content,
        createdBy: adminId,
      })
      .onConflictDoNothing({ target: features.slug });
  }
  console.log('features:', seedFeatures.map((f) => f.slug).join(', '));

  console.log('Done.');
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
