"use client";

import { useEffect, useState } from "react";
import {
  useAdminConfig,
  useUpdateAdminConfig,
} from "@/app/(operational-dashboard)/api/admin/admin-config/(routes)/client";

export function GoogleSheetsCredentialsEditor() {
  const { data, isLoading } = useAdminConfig();
  const updateMut = useUpdateAdminConfig();

  const [clientEmail, setClientEmail] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (data) setClientEmail(data.googleSheetsClientEmail ?? "");
  }, [data]);

  if (isLoading) return null;

  async function save() {
    setSaved(false);
    await updateMut.mutateAsync({
      googleSheetsClientEmail: clientEmail || null,
      ...(privateKey ? { googleSheetsPrivateKey: privateKey } : {}),
    });
    setPrivateKey("");
    setSaved(true);
  }

  return (
    <div className="space-y-4 rounded-lg border bg-white p-4">
      <h2 className="font-semibold">Google Sheets service account</h2>
      <p className="text-sm text-gray-500">
        From the service account's downloaded JSON key. Share each target sheet
        (Editor access) with this client email before using the form integration.
      </p>

      <label className="block space-y-1">
        <span className="block text-sm font-medium">Client email</span>
        <input
          className="input font-mono"
          placeholder="name@project.iam.gserviceaccount.com"
          value={clientEmail}
          onChange={(e) => setClientEmail(e.target.value)}
        />
      </label>

      <label className="block space-y-1">
        <span className="block text-sm font-medium">Private key</span>
        <textarea
          className="input font-mono"
          rows={8}
          placeholder={
            data?.googleSheetsPrivateKeySet
              ? "Private key is set — leave blank to keep it, or paste a new one to replace it"
              : "-----BEGIN PRIVATE KEY-----\n…\n-----END PRIVATE KEY-----\n"
          }
          value={privateKey}
          onChange={(e) => setPrivateKey(e.target.value)}
        />
        <span className="block text-xs text-gray-500">
          {data?.googleSheetsPrivateKeySet ? "A private key is currently set." : "No private key set yet."} Never
          shown back once saved.
        </span>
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
