import Image from "next/image";
import { Link as I18nLink } from "@/app/(customer-facing)/i18n/navigation";

export interface FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export function Footer({
  companyName,
  logo,
  footerLinks,
  footerText,
}: {
  companyName: string;
  logo: string | null;
  footerLinks: FooterColumn[];
  footerText: string | null;
}) {
  return (
    <footer className="mt-16 border-t bg-gray-50">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-10 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
            {logo ? (
              <Image src={logo} alt={companyName} width={28} height={28} className="h-7 w-7 rounded object-contain" />
            ) : null}
            {companyName}
          </div>
          {footerText && <p className="mt-2 text-sm text-gray-500">{footerText}</p>}
        </div>
        {footerLinks.map((col) => (
          <div key={col.title}>
            <div className="mb-2 text-sm font-semibold">{col.title}</div>
            <ul className="space-y-1">
              {col.links.map((l) => (
                <li key={l.href}>
                  <I18nLink href={l.href} className="text-sm text-gray-500 hover:text-brand-dark">
                    {l.label}
                  </I18nLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t py-4 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} {companyName}. All rights reserved.
      </div>
    </footer>
  );
}
