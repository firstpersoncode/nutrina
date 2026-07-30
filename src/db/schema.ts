import {
  pgTable,
  uuid,
  text,
  integer,
  bigint,
  boolean,
  timestamp,
  jsonb,
  doublePrecision,
  pgEnum,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

/* -------------------------------------------------------- i18n column types */
// The jsonb `translations` columns hold per-locale overrides for the
// non-default language(s). The field shapes live with the schema (they
// describe stored data); each app module owns its own read/resolve helpers.

/** Per-locale override for a content entity (pages, blogs, products, …). */
export interface ContentTranslationFields {
  [k: string]: unknown;
  title?: string | null;
  description?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  metaTags?: string[] | null;
  content?: Record<string, unknown> | null;
}
export type ContentTranslations = Record<string, ContentTranslationFields>;

/** Per-locale override for site config chrome. */
export interface SiteConfigTranslationFields {
  [k: string]: unknown;
  companyName?: string;
  footerText?: string | null;
  navigations?: unknown;
  footerLinks?: unknown;
}
export type SiteConfigTranslations = Record<string, SiteConfigTranslationFields>;

/* ------------------------------------------------------- dynamic form config */
// Admin-authored customer-facing form (pages/features), synced to a
// Google Sheet tab on submit. See `pages.formConfig` / `features.formConfig`.

export type FormFieldType =
  | "text"
  | "textarea"
  | "number"
  | "email"
  | "phone"
  | "select"
  | "checkbox"
  | "date"
  | "file"
  | "location";

export interface FormFieldSpec {
  id: string; // stable client-generated id
  type: FormFieldType;
  label: string;
  key: string; // data key + sheet column header
  required?: boolean;
  options?: string[]; // 'select' only
  placeholder?: string;
}

export interface FormConfig {
  visible: boolean;
  displayMode: "dialog" | "inline";
  sheetUrl?: string | null; // raw pasted tab link
  spreadsheetId?: string | null; // parsed from sheetUrl
  gid?: string | null; // parsed tab id from sheetUrl
  fields: FormFieldSpec[];
}

export const defaultFormConfig: FormConfig = {
  visible: false,
  displayMode: "inline",
  fields: [],
};

/* ------------------------------------------------------------------ enums */

export const productStatus = pgEnum("product_status", [
  "draft",
  "active",
  "archived",
]);
export const promoStatus = pgEnum("promo_status", [
  "draft",
  "active",
  "expired",
  "archived",
]);
export const blogStatus = pgEnum("blog_status", [
  "draft",
  "published",
  "archived",
]);
export const pageStatus = pgEnum("page_status", [
  "draft",
  "published",
  "archived",
]);
export const featureStatus = pgEnum("feature_status", [
  "draft",
  "published",
  "archived",
]);
export const orderStatus = pgEnum("order_status", [
  "pending",
  "active",
  "completed",
  "cancelled",
]);
export const deliveryStatus = pgEnum("delivery_status", [
  "pending",
  "prepared",
  "picked",
  "delivered",
  "finished",
  "cancelled",
]);
export const paymentStatus = pgEnum("payment_status", [
  "pending",
  "paid",
  "finished",
  "expired",
  "cancelled",
]);
export const refundStatus = pgEnum("refund_status", [
  "requested",
  "refunded",
  "finished",
  "cancelled",
]);
export const fulfillmentStatus = pgEnum("fulfillment_status", [
  "active",
  "completed",
  "cancelled",
]);
// Receipt is to refunds what fulfillment is to payments.
export const receiptStatus = pgEnum("receipt_status", [
  "active",
  "completed",
  "cancelled",
]);
export const otpPurpose = pgEnum("otp_purpose", [
  "courier_signin",
  "refund_request",
]);
export const otpRequestStatus = pgEnum("otp_request_status", [
  "pending",
  "approved",
  "rejected",
]);

/* ------------------------------------------------------------------ admins */

export const admins = pgTable(
  "admins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    username: text("username").notNull(),
    password: text("password").notNull(), // bcrypt hash
    accessLevel: integer("access_level").notNull().default(0), // 0..9
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    usernameUq: uniqueIndex("admins_username_uq").on(t.username),
  }),
);

/* ---------------------------------------------------------------- couriers */

export const couriers = pgTable(
  "couriers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    phone: text("phone").notNull(), // whatsapp, E.164
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    phoneUq: uniqueIndex("couriers_phone_uq").on(t.phone),
  }),
);

// A courier's device location, captured each time they open the dashboard.
export const courierCoordinates = pgTable(
  "courier_coordinates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    courierId: uuid("courier_id")
      .notNull()
      .references(() => couriers.id, { onDelete: "cascade" }),
    lat: doublePrecision("lat").notNull(),
    lng: doublePrecision("lng").notNull(),
    province: text("province"),
    city: text("city"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    courierIdx: index("courier_coordinates_courier_idx").on(t.courierId),
    createdIdx: index("courier_coordinates_created_idx").on(t.createdAt),
  }),
);

/* --------------------------------------------------------------- customers */

export const customers = pgTable(
  "customers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(), // whatsapp
    // lead capture: admin-generated session token; identifies the customer when
    // they open the info-capture link and submit the form.
    leadToken: uuid("lead_token").defaultRandom().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid("created_by").references(() => admins.id),
  },
  (t) => ({
    emailUq: uniqueIndex("customers_email_uq").on(t.email),
    phoneIdx: index("customers_phone_idx").on(t.phone),
    leadTokenIdx: uniqueIndex("customers_lead_token_uq").on(t.leadToken),
  }),
);

export const addresses = pgTable(
  "addresses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    province: text("province").notNull(),
    city: text("city").notNull(),
    address: text("address").notNull(),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    contact: text("contact"),
    isPrimary: boolean("is_primary").notNull().default(false),
  },
  (t) => ({
    ownerIdx: index("addresses_owner_idx").on(t.ownerId),
  }),
);

/* ---------------------------------------------------------------- products */

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code"), // user-facing PD_xxxxxxxxxx
    status: productStatus("status").notNull().default("draft"),
    title: text("title").notNull(),
    sku: text("sku"),
    template: text("template").notNull().default("product-detail"), // template name
    pictures: jsonb("pictures").$type<string[]>().notNull().default([]),
    labels: jsonb("labels").$type<string[]>().notNull().default([]),
    description: text("description"),
    // Filled product-template structure (see dashboard lib/product-templates).
    content: jsonb("content").$type<Record<string, unknown>>().notNull().default({}),
    // Per-locale overrides for non-default languages (see ContentTranslations).
    translations: jsonb("translations")
      .$type<ContentTranslations>()
      .notNull()
      .default({}),
    metaPicture: text("meta_picture"),
    metaDescription: text("meta_description"),
    metaTitle: text("meta_title"),
    metaTags: jsonb("meta_tags").$type<string[]>().notNull().default([]),
    relatedProducts: jsonb("related_products")
      .$type<string[]>()
      .notNull()
      .default([]),
    price: bigint("price", { mode: "number" }).notNull().default(0), // rupiah
    // A product can have at most one promo applied directly (admin-set).
    promoId: uuid("promo_id").references(() => promos.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid("created_by").references(() => admins.id),
  },
  (t) => ({
    statusIdx: index("products_status_idx").on(t.status),
    codeUq: uniqueIndex("products_code_uq").on(t.code),
    promoIdx: index("products_promo_idx").on(t.promoId),
  }),
);

/* ------------------------------------------------------------------ promos */

export const promos = pgTable(
  "promos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code").notNull(),
    status: promoStatus("status").notNull().default("draft"),
    title: text("title").notNull(),
    template: text("template").notNull().default("promo-detail"), // template name
    pictures: jsonb("pictures").$type<string[]>().notNull().default([]),
    labels: jsonb("labels").$type<string[]>().notNull().default([]),
    description: text("description"),
    // Filled promo-template structure (see dashboard lib/promo-templates).
    content: jsonb("content").$type<Record<string, unknown>>().notNull().default({}),
    // Per-locale overrides for non-default languages (see ContentTranslations).
    translations: jsonb("translations")
      .$type<ContentTranslations>()
      .notNull()
      .default({}),
    metaPicture: text("meta_picture"),
    metaDescription: text("meta_description"),
    metaTitle: text("meta_title"),
    metaTags: jsonb("meta_tags").$type<string[]>().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid("created_by").references(() => admins.id),
    // Promo is applied to products directly (products.promoId). No product /
    // order-duration / quantity rules and no validity window — just a discount.
    // discount: percent (0..100) or flat amount; keep both, null when unused
    discountPercent: integer("discount_percent"),
    discountAmount: bigint("discount_amount", { mode: "number" }),
  },
  (t) => ({
    codeUq: uniqueIndex("promos_code_uq").on(t.code),
    statusIdx: index("promos_status_idx").on(t.status),
  }),
);

export const productsRelations = relations(products, ({ one }) => ({
  promo: one(promos, { fields: [products.promoId], references: [promos.id] }),
}));

export const promosRelations = relations(promos, ({ many }) => ({
  products: many(products),
}));

/* ------------------------------------------------------------------- blogs */

export const blogs = pgTable(
  "blogs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code"), // user-facing BL_xxxxxxxxxx
    status: blogStatus("status").notNull().default("draft"),
    title: text("title").notNull(),
    slug: text("slug").notNull(), // public fetch key
    template: text("template").notNull(), // template name
    pictures: jsonb("pictures").$type<string[]>().notNull().default([]),
    labels: jsonb("labels").$type<string[]>().notNull().default([]),
    description: text("description"),
    // Filled blog-template structure (see dashboard lib/blog-templates).
    content: jsonb("content").$type<Record<string, unknown>>().notNull().default({}),
    // Per-locale overrides for non-default languages (see ContentTranslations).
    translations: jsonb("translations")
      .$type<ContentTranslations>()
      .notNull()
      .default({}),
    metaPicture: text("meta_picture"),
    metaDescription: text("meta_description"),
    metaTitle: text("meta_title"),
    metaTags: jsonb("meta_tags").$type<string[]>().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid("created_by").references(() => customers.id),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    publishedBy: uuid("published_by").references(() => admins.id),
  },
  (t) => ({
    statusIdx: index("blogs_status_idx").on(t.status),
    publishedAtIdx: index("blogs_published_at_idx").on(t.publishedAt),
    codeUq: uniqueIndex("blogs_code_uq").on(t.code),
  }),
);

/* ------------------------------------------------------------- cms pages */
// Template-driven CMS pages. Mirrors blogs, but `content` holds the filled
// template structure (JSON) and `slug` is the public fetch key.

export const pages = pgTable(
  "pages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code"), // user-facing PG_xxxxxxxxxx
    status: pageStatus("status").notNull().default("draft"),
    title: text("title").notNull(),
    slug: text("slug").notNull(), // public fetch key
    template: text("template").notNull(), // template name
    content: jsonb("content").$type<Record<string, unknown>>().notNull().default({}),
    // Per-locale overrides for non-default languages (see ContentTranslations).
    translations: jsonb("translations")
      .$type<ContentTranslations>()
      .notNull()
      .default({}),
    description: text("description"),
    metaDescription: text("meta_description"),
    metaTitle: text("meta_title"),
    metaTags: jsonb("meta_tags").$type<string[]>().notNull().default([]),
    isPrivate: boolean("is_private").notNull().default(false),
    // Admin-authored dynamic form (Google Sheets integration). See FormConfig.
    formConfig: jsonb("form_config")
      .$type<FormConfig>()
      .notNull()
      .default(defaultFormConfig),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid("created_by").references(() => admins.id),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    publishedBy: uuid("published_by").references(() => admins.id),
  },
  (t) => ({
    statusIdx: index("pages_status_idx").on(t.status),
    codeUq: uniqueIndex("pages_code_uq").on(t.code),
    slugUq: uniqueIndex("pages_slug_uq").on(t.slug),
  }),
);

export const features = pgTable(
  "features",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code"), // user-facing PG_xxxxxxxxxx
    status: featureStatus("status").notNull().default("draft"),
    title: text("title").notNull(),
    slug: text("slug").notNull(), // public fetch key
    template: text("template").notNull(), // template name
    content: jsonb("content").$type<Record<string, unknown>>().notNull().default({}),
    // Per-locale overrides for non-default languages (see ContentTranslations).
    translations: jsonb("translations")
      .$type<ContentTranslations>()
      .notNull()
      .default({}),
    description: text("description"),
    metaDescription: text("meta_description"),
    metaTitle: text("meta_title"),
    metaTags: jsonb("meta_tags").$type<string[]>().notNull().default([]),
    isPrivate: boolean("is_private").notNull().default(false),
    // Admin-authored dynamic form (Google Sheets integration). See FormConfig.
    formConfig: jsonb("form_config")
      .$type<FormConfig>()
      .notNull()
      .default(defaultFormConfig),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid("created_by").references(() => admins.id),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    publishedBy: uuid("published_by").references(() => admins.id),
  },
  (t) => ({
    statusIdx: index("features_status_idx").on(t.status),
    codeUq: uniqueIndex("features_code_uq").on(t.code),
    slugUq: uniqueIndex("features_slug_uq").on(t.slug),
  }),
);

/* ------------------------------------------------------------------ orders */

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code"), // user-facing O_xxxxxxxxxx
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id),
    status: orderStatus("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid("created_by").references(() => customers.id),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    cancelledBy: uuid("cancelled_by").references(() => admins.id),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    deliveryTime: text("delivery_time"), // e.g. "08:00"
    fees: bigint("fees", { mode: "number" }).notNull().default(0),
    total: bigint("total", { mode: "number" }).notNull().default(0),
    promoId: uuid("promo_id").references(() => promos.id),
  },
  (t) => ({
    customerIdx: index("orders_customer_idx").on(t.customerId),
    statusIdx: index("orders_status_idx").on(t.status),
    codeUq: uniqueIndex("orders_code_uq").on(t.code),
  }),
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id),
    note: text("note"),
  },
  (t) => ({
    orderIdx: index("order_items_order_idx").on(t.orderId),
    productIdx: index("order_items_product_idx").on(t.productId),
  }),
);

export const deliveries = pgTable(
  "deliveries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code"), // user-facing DL_xxxxxxxxxx
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    status: deliveryStatus("status").notNull().default("pending"),
    // Snapshot of the delivery address captured at delivery creation time.
    // Stored (not derived) so later customer address edits/deletes never
    // retroactively change a delivery's recorded destination.
    deliveryAddress: text("delivery_address"),
    deliveryCity: text("delivery_city"),
    deliveryProvince: text("delivery_province"),
    deliveryLat: doublePrecision("delivery_lat"),
    deliveryLng: doublePrecision("delivery_lng"),
    deliveryContact: text("delivery_contact"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid("created_by").references(() => admins.id),
    // scheduled delivery moment used for "closest delivery time" sorting
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    preparedAt: timestamp("prepared_at", { withTimezone: true }),
    pickedAt: timestamp("picked_at", { withTimezone: true }),
    pickedBy: uuid("picked_by").references(() => couriers.id),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    cancelledBy: uuid("cancelled_by").references(() => admins.id),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    finishedBy: uuid("finished_by").references(() => admins.id),
  },
  (t) => ({
    orderIdx: index("deliveries_order_idx").on(t.orderId),
    statusIdx: index("deliveries_status_idx").on(t.status),
    scheduledIdx: index("deliveries_scheduled_idx").on(t.scheduledAt),
    pickedByIdx: index("deliveries_picked_by_idx").on(t.pickedBy),
    codeUq: uniqueIndex("deliveries_code_uq").on(t.code),
  }),
);

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code"), // user-facing invoice IV_xxxxxxxxxx
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    status: paymentStatus("status").notNull().default("pending"),
    method: text("method"),
    total: bigint("total", { mode: "number" }).notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid("created_by").references(() => customers.id),
    expiredAt: timestamp("expired_at", { withTimezone: true }),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    paidBy: uuid("paid_by").references(() => customers.id),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    finishedBy: uuid("finished_by").references(() => admins.id),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    cancelledBy: uuid("cancelled_by").references(() => admins.id),
    // NOTE: payment proof is NOT stored on payments — it lives only in
    // payment_proofs, tied to the fulfillment.
    // payment gateway reference
    gatewayRef: text("gateway_ref"),
    gatewayPayload: jsonb("gateway_payload"),
  },
  (t) => ({
    orderIdx: index("payments_order_idx").on(t.orderId),
    statusIdx: index("payments_status_idx").on(t.status),
    codeUq: uniqueIndex("payments_code_uq").on(t.code),
  }),
);

export const refunds = pgTable(
  "refunds",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code"), // user-facing RF_xxxxxxxxxx
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    status: refundStatus("status").notNull().default("requested"),
    total: bigint("total", { mode: "number" }).notNull().default(0),
    reason: text("reason"), // customer's stated reason for the refund
    // customer's bank details for the refund transfer
    bankName: text("bank_name"),
    bankAccount: text("bank_account"), // account number
    bankAccountName: text("bank_account_name"), // beneficiary name
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid("created_by").references(() => customers.id),
    expiredAt: timestamp("expired_at", { withTimezone: true }),
    refundAt: timestamp("refund_at", { withTimezone: true }),
    refundBy: uuid("refund_by").references(() => admins.id),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    cancelledBy: uuid("cancelled_by").references(() => admins.id),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    finishedBy: uuid("finished_by").references(() => admins.id),
    // NOTE: refund proof is NOT stored on refunds — it lives only in
    // refund_proofs, tied to the receipt.
  },
  (t) => ({
    orderIdx: index("refunds_order_idx").on(t.orderId),
    statusIdx: index("refunds_status_idx").on(t.status),
    codeUq: uniqueIndex("refunds_code_uq").on(t.code),
  }),
);

/* ----------------------------------------------------------- fulfillments */
// Created when an order's invoice is paid; tracks fulfilling the order.

export const fulfillments = pgTable(
  "fulfillments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code"), // user-facing FF_xxxxxxxxxx
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    status: fulfillmentStatus("status").notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  },
  (t) => ({
    orderIdx: index("fulfillments_order_idx").on(t.orderId),
    statusIdx: index("fulfillments_status_idx").on(t.status),
    codeUq: uniqueIndex("fulfillments_code_uq").on(t.code),
  }),
);

/* -------------------------------------------------------- payment proofs */
// Admin-uploaded transfer proof (stored in R2), tied to the fulfillment.

export const paymentProofs = pgTable(
  "payment_proofs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    fulfillmentId: uuid("fulfillment_id")
      .notNull()
      .references(() => fulfillments.id, { onDelete: "cascade" }),
    paymentId: uuid("payment_id").references(() => payments.id, { onDelete: "set null" }),
    // Store the object key (folder/filename); FE builds the URL from
    // NEXT_PUBLIC_S3_PUBLIC_URL. `url` kept nullable for legacy rows.
    objectKey: text("object_key"),
    url: text("url"),
    fileName: text("file_name"),
    contentType: text("content_type"),
    uploadedBy: uuid("uploaded_by").references(() => admins.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    fulfillmentIdx: index("payment_proofs_fulfillment_idx").on(t.fulfillmentId),
  }),
);

/* --------------------------------------------------------------- receipts */
// Created when an admin approves a refund (with proof); the refund analogue of
// a fulfillment. Mirrors the payment → fulfillment relationship.

export const receipts = pgTable(
  "receipts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code"), // user-facing RC_xxxxxxxxxx
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    status: receiptStatus("status").notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  },
  (t) => ({
    orderIdx: index("receipts_order_idx").on(t.orderId),
    statusIdx: index("receipts_status_idx").on(t.status),
    codeUq: uniqueIndex("receipts_code_uq").on(t.code),
  }),
);

/* --------------------------------------------------------- refund proofs */
// Admin-uploaded refund proof (stored in R2), tied to the receipt. The refund
// analogue of a payment proof.

export const refundProofs = pgTable(
  "refund_proofs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    receiptId: uuid("receipt_id")
      .notNull()
      .references(() => receipts.id, { onDelete: "cascade" }),
    refundId: uuid("refund_id").references(() => refunds.id, { onDelete: "set null" }),
    // Store the object key (folder/filename); FE builds the URL from
    // NEXT_PUBLIC_S3_PUBLIC_URL. `url` kept nullable for legacy rows.
    objectKey: text("object_key"),
    url: text("url"),
    fileName: text("file_name"),
    contentType: text("content_type"),
    uploadedBy: uuid("uploaded_by").references(() => admins.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    receiptIdx: index("refund_proofs_receipt_idx").on(t.receiptId),
  }),
);

/* ------------------------------------------------------------------- otps */

export const otps = pgTable(
  "otps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    phone: text("phone").notNull(),
    codeHash: text("code_hash").notNull(),
    purpose: otpPurpose("purpose").notNull(),
    // optional reference (e.g. order id for refund otp)
    refId: text("ref_id"),
    // failed verification attempts; the OTP is locked once this hits the cap
    attempts: integer("attempts").notNull().default(0),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    consumedAt: timestamp("consumed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    phonePurposeIdx: index("otps_phone_purpose_idx").on(t.phone, t.purpose),
  }),
);

/**
 * MVP manual OTP delivery: users request an OTP, an admin approves it, the
 * system generates the code (stored hashed in `otps`), and the admin sends it
 * manually via a prefilled WhatsApp link.
 *
 * The request queue is split by intention into two explicit tables — courier
 * sign-in requests and customer refund requests — while the issued codes still
 * share the `otps` table (discriminated by `purpose`).
 */
export const courierSigninRequests = pgTable(
  "courier_signin_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    phone: text("phone").notNull(),
    courierId: uuid("courier_id").references(() => couriers.id, {
      onDelete: "set null",
    }),
    // display label so admins recognize who is requesting (courier name)
    label: text("label"),
    status: otpRequestStatus("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    approvedBy: uuid("approved_by").references(() => admins.id),
  },
  (t) => ({
    statusIdx: index("courier_signin_requests_status_idx").on(t.status),
    createdIdx: index("courier_signin_requests_created_idx").on(t.createdAt),
  }),
);

export const customerRefundRequests = pgTable(
  "customer_refund_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    phone: text("phone").notNull(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    customerId: uuid("customer_id").references(() => customers.id, {
      onDelete: "set null",
    }),
    // display label so admins recognize who is requesting (customer name/order)
    label: text("label"),
    reason: text("reason"), // customer's stated reason for the refund
    // customer's bank details for the refund transfer
    bankName: text("bank_name"),
    bankAccount: text("bank_account"), // account number
    bankAccountName: text("bank_account_name"), // beneficiary name
    status: otpRequestStatus("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    approvedBy: uuid("approved_by").references(() => admins.id),
  },
  (t) => ({
    statusIdx: index("customer_refund_requests_status_idx").on(t.status),
    createdIdx: index("customer_refund_requests_created_idx").on(t.createdAt),
    orderIdx: index("customer_refund_requests_order_idx").on(t.orderId),
  }),
);

/* ------------------------------------------------------- payment methods */
// Admin-configured bank-transfer accounts shown to customers on the invoice.

export const paymentMethods = pgTable(
  "payment_methods",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bankName: text("bank_name").notNull(),
    accountName: text("account_name").notNull(),
    accountNumber: text("account_number").notNull(),
    note: text("note"),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    activeIdx: index("payment_methods_active_idx").on(t.isActive),
  }),
);

/* ---------------------------------------------------- content / site config */
// Single-row config for customer-facing curated content.

// Global branding + chrome. Page content itself lives in CMS pages.
export const siteConfig = pgTable("site_config", {
  id: integer("id").primaryKey().default(1), // enforce single row = 1
  companyName: text("company_name").notNull().default("Nutrina"),
  logo: text("logo"), // brand image url (FE + dashboards)
  // Header navigation; items with children render as dropdowns.
  navigations: jsonb("navigations")
    .$type<{ label: string; href: string; children?: { label: string; href: string }[] }[]>()
    .notNull()
    .default([]),
  // Footer link columns.
  footerLinks: jsonb("footer_links")
    .$type<{ title: string; links: { label: string; href: string }[] }[]>()
    .notNull()
    .default([]),
  footerText: text("footer_text"),
  // Configured languages (ISO 639-1 codes). First added is the default until
  // the admin changes `defaultLanguage`. `defaultLanguage` must be one of
  // `languages`; the base columns hold the default-language content.
  languages: jsonb("languages").$type<string[]>().notNull().default(["en", "id"]),
  defaultLanguage: text("default_language").notNull().default("en"),
  // Per-locale overrides for non-default languages (see ContentTranslations).
  translations: jsonb("translations")
    .$type<SiteConfigTranslations>()
    .notNull()
    .default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* ------------------------------------------------------------ admin config */
// Single-row config managed only from the admin dashboard. Holds a mix of
// secret integration credentials (googleSheets*) and admin-managed contact
// info (contactWhatsapp). It's kept separate from `site_config` mainly so the
// google-sheets secret never round-trips through the customer-facing/public
// site-config read path — but `contactWhatsapp` here IS meant to be read (not
// written) by customer-facing to render the public WhatsApp CTA. Callers must
// be careful never to select/forward googleSheetsPrivateKey to the browser.

export const adminConfig = pgTable("admin_config", {
  id: integer("id").primaryKey().default(1), // enforce single row = 1
  googleSheetsClientEmail: text("google_sheets_client_email"),
  googleSheetsPrivateKey: text("google_sheets_private_key"),
  contactWhatsapp: text("contact_whatsapp"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* --------------------------------------------------------------- relations */

export const customersRelations = relations(customers, ({ many }) => ({
  addresses: many(addresses),
  orders: many(orders),
}));

export const addressesRelations = relations(addresses, ({ one }) => ({
  owner: one(customers, {
    fields: [addresses.ownerId],
    references: [customers.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
  promo: one(promos, { fields: [orders.promoId], references: [promos.id] }),
  items: many(orderItems),
  deliveries: many(deliveries),
  payments: many(payments),
  refunds: many(refunds),
  fulfillments: many(fulfillments),
  receipts: many(receipts),
}));

export const fulfillmentsRelations = relations(fulfillments, ({ one, many }) => ({
  order: one(orders, { fields: [fulfillments.orderId], references: [orders.id] }),
  paymentProofs: many(paymentProofs),
}));

export const paymentProofsRelations = relations(paymentProofs, ({ one }) => ({
  fulfillment: one(fulfillments, {
    fields: [paymentProofs.fulfillmentId],
    references: [fulfillments.id],
  }),
}));

export const receiptsRelations = relations(receipts, ({ one, many }) => ({
  order: one(orders, { fields: [receipts.orderId], references: [orders.id] }),
  refundProofs: many(refundProofs),
}));

export const refundProofsRelations = relations(refundProofs, ({ one }) => ({
  receipt: one(receipts, {
    fields: [refundProofs.receiptId],
    references: [receipts.id],
  }),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

export const deliveriesRelations = relations(deliveries, ({ one }) => ({
  order: one(orders, { fields: [deliveries.orderId], references: [orders.id] }),
  courier: one(couriers, {
    fields: [deliveries.pickedBy],
    references: [couriers.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, { fields: [payments.orderId], references: [orders.id] }),
}));

export const refundsRelations = relations(refunds, ({ one }) => ({
  order: one(orders, { fields: [refunds.orderId], references: [orders.id] }),
}));
