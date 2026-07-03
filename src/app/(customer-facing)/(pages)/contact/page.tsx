import { env } from "@/app/(customer-facing)/lib/env";
import { adminWaLink, contactAdminMessage } from "../../lib/whatsapp";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  const waLink = adminWaLink(env.adminWhatsapp(), contactAdminMessage());
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-semibold">Contact us</h1>
      <p className="mt-4 text-gray-600">
        Questions about our meals, plans, or an existing order? Reach out — we
        are happy to help.
      </p>
      <div className="mt-6 space-y-3">
        {waLink && (
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark"
          >
            Contact admin on WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
