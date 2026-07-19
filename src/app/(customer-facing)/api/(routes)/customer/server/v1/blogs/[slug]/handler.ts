import { getPublicBlogBySlug } from '@/app/(customer-facing)/api/repositories/blogs';

export async function HANDLER_GET(slug: string) {
  return getPublicBlogBySlug(slug);
}
