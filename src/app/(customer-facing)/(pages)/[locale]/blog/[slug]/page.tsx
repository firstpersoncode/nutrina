import BlogTemplates, {
  generateMetadata,
  generateStaticParams
} from '@/app/(customer-facing)/containers/BlogTemplates';

export { generateMetadata, generateStaticParams };
export const revalidate = 300;
export default BlogTemplates;
