/** Build a wa.me link to the admin with a prefilled message. */
export function adminWaLink(adminPhone: string, message: string): string | undefined {
  const digits = adminPhone.replace(/[^\d]/g, "");
  if (!digits) return undefined;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
