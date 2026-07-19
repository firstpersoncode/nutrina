import PromoTemplates, {
  generateMetadata,
  generateStaticParams
} from '@/app/(customer-facing)/containers/PromoTemplates';

export { generateMetadata, generateStaticParams };
export const revalidate = 60;
export default PromoTemplates;