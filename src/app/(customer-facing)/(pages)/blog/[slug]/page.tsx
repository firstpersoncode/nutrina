import BlogDetails, {
  generateMetadata,
} from '@/app/(customer-facing)/containers/BlogTemplates';

export { generateMetadata };
export const dynamic = 'force-static';
export default BlogDetails;
