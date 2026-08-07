import ProductTemplates, {
  generateMetadata,
  generateStaticParams
} from '@/app/(customer-facing)/containers/ProductTemplates';

export { generateMetadata, generateStaticParams };
export const revalidate = 300;
export default ProductTemplates;
