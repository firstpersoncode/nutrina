"use client";

import { ContentConfigEditor } from "./content-config-editor";

export default function SiteConfigDetail() {
  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Site config</h1>
      <p className="mb-4 text-sm text-gray-500">
        Global branding &amp; chrome: company name, logo, header navigation, and
        footer. Page content lives in CMS &gt; Pages.
      </p>
      <ContentConfigEditor />
    </div>
  );
}
