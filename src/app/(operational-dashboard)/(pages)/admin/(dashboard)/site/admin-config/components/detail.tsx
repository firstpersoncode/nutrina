"use client";

import { GoogleSheetsCredentialsEditor } from "./google-sheets-credentials-editor";
import { ContactWhatsappEditor } from "./contact-whatsapp-editor";

export default function AdminConfigDetail() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="mb-4 text-2xl font-semibold">Admin config</h1>
        <p className="text-sm text-gray-500">
          Integration credentials and contact info managed centrally by admins.
        </p>
      </div>
      <ContactWhatsappEditor />
      <GoogleSheetsCredentialsEditor />
    </div>
  );
}
