"use client";

import { useState } from "react";
import Image from "next/image";
import { useUploadFile } from "@/app/(operational-dashboard)/api/admin/integration/r2/uploads/(routes)/client";

interface ImageUploaderProps {
  value: string[];
  onChange: (urls: string[]) => void;
  folder?: string;
  multiple?: boolean;
  label?: string;
}

export function ImageUploader({
  value,
  onChange,
  folder = "uploads",
  multiple = true,
  label = "Images",
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const uploadMut = useUploadFile();

  async function upload(files: FileList) {
    setUploading(true);
    setError(null);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const { url } = await uploadMut.mutateAsync({ file, folder });
        urls.push(url);
      }
      onChange(multiple ? [...value, ...urls] : urls.slice(0, 1));
    } catch (e) {
      setError(e instanceof Error ? e.message : "upload failed");
    } finally {
      setUploading(false);
    }
  }

  function remove(url: string) {
    onChange(value.filter((u) => u !== url));
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">{label}</label>
      <div className="flex flex-wrap gap-2">
        {value.map((url) => (
          <div key={url} className="relative h-20 w-20 overflow-hidden rounded border">
            <Image src={url} alt="" fill className="object-cover" sizes="80px" />
            <button
              type="button"
              onClick={() => remove(url)}
              className="absolute right-0 top-0 bg-red-600 px-1 text-xs text-white"
            >
              ×
            </button>
          </div>
        ))}
        <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded border border-dashed text-xs text-gray-500 hover:bg-gray-50">
          {uploading ? "…" : "+ Add"}
          <input
            type="file"
            accept="image/*"
            multiple={multiple}
            className="hidden"
            onChange={(e) => e.target.files && upload(e.target.files)}
          />
        </label>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
