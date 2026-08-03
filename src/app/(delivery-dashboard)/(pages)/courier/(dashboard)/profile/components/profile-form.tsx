"use client";

import { useState } from "react";
import {
  useCourierProfile,
  useUpdateCourierProfile,
  type CourierRow,
} from "@/app/(delivery-dashboard)/api/courier/couriers/(routes)/profile/client";

export function ProfileForm({ initial }: { initial?: CourierRow }) {
  const { data } = useCourierProfile(initial);
  const profile = data ?? initial;
  const updateMut = useUpdateCourierProfile();
  const [name, setName] = useState(profile?.name ?? "");
  const [saved, setSaved] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setSaved(false);
        await updateMut.mutateAsync(name);
        setSaved(true);
      }}
      className="space-y-4 rounded-lg border bg-white p-6"
    >
      <label className="block space-y-1">
        <span className="text-sm font-medium">Name</span>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label className="block space-y-1">
        <span className="text-sm font-medium">Phone (WhatsApp)</span>
        <input className="input bg-gray-100" value={profile?.phone ?? ""} readOnly disabled />
        <span className="text-xs text-gray-400">Phone number cannot be changed.</span>
      </label>
      {updateMut.isError && <p className="text-sm text-red-600">{updateMut.error.message}</p>}
      {saved && <p className="text-sm text-green-600">Saved!</p>}
      <button disabled={updateMut.isPending} className="rounded-md bg-brand px-6 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60">
        {updateMut.isPending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
