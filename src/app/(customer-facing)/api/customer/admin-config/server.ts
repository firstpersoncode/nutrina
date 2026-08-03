import { getAdminConfig as _getAdminConfigRepo } from '@/app/(customer-facing)/api/customer/admin-config/repositories/admin-config';

/** Uncached passthrough — see the repository for why. Exposes only what
 * templates need (contactWhatsapp); the google-sheets secret stays internal
 * to the forms feature's own lib. */
export async function getAdminConfig(): Promise<{ contactWhatsapp: string | null }> {
  const { contactWhatsapp } = await _getAdminConfigRepo();
  return { contactWhatsapp };
}
