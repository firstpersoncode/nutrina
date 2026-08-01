import { addresses, blogs, customers, pages, features, products, promos } from "@/db/schema";

export type PublicProduct = typeof products.$inferSelect;
export type PublicPromo = typeof promos.$inferSelect;
export type PublicBlog = typeof blogs.$inferSelect;
export type PublicPage = typeof pages.$inferSelect;
export type PublicFeature = typeof features.$inferSelect;
export type ProductWithPromo = PublicProduct & { promo: PublicPromo | null };
export type Customer = typeof customers.$inferSelect & {
  addresses: (typeof addresses.$inferSelect)[];
};
