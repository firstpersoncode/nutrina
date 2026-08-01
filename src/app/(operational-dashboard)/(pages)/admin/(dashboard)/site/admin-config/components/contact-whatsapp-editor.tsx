"use client";

import { useEffect, useState } from "react";
import {
  useAdminConfig,
  useUpdateAdminConfig,
} from "@/app/(operational-dashboard)/api/admin/admin-config/(routes)/client";

export function ContactWhatsappEditor() {
  const { data, isLoading } = useAdminConfig();
  const updateMut = useUpdateAdminConfig();

  const [contactWhatsapp, setContactWhatsapp] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (data) setContactWhatsapp(data.contactWhatsapp ?? "");
  }, [data]);

  if (isLoading) return null;

  async function save() {
    setSaved(false);
    await updateMut.mutateAsync({ contactWhatsapp: contactWhatsapp || null });
    setSaved(true);
  }

  return (
    <div className="space-y-4 rounded-lg border bg-white p-4">
      <h2 className="font-semibold">Contact WhatsApp</h2>
      <p className="text-sm text-gray-500">
        Shown as the customer-facing "Chat on WhatsApp" contact button and used in
        order/payment/invoice WhatsApp links.
      </p>

      <label className="block space-y-1">
        <span className="block text-sm font-medium">Phone number</span>
        <input
          className="input"
          placeholder="+6281234567890"
          value={contactWhatsapp}
          onChange={(e) => setContactWhatsapp(e.target.value)}
        />
      </label>

      {updateMut.isError && <p className="text-sm text-red-600">{updateMut.error.message}</p>}
      {saved && !updateMut.isPending && <p className="text-sm text-green-600">Saved!</p>}

      <button
        disabled={updateMut.isPending}
        onClick={save}
        className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {updateMut.isPending ? "Saving…" : "Save"}
      </button>

      <style jsx>{`
        :global(.input) {
          width: 100%;
          border: 1px solid #e5e7eb;
          border-radius: 0.375rem;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }
        :global(.input:focus) {
          border-color: #16a34a;
        }
      `}</style>
    </div>
  );
}
