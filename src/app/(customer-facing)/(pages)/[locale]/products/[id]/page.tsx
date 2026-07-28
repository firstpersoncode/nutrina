import ProductDetails, {
  generateMetadata,
  generateStaticParams
} from '@/app/(customer-facing)/containers/ProductTemplates';

export { generateMetadata, generateStaticParams };
export const revalidate = 300;
export default ProductDetails;
