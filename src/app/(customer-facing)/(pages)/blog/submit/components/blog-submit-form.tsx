"use client";

import { useState } from "react";
import { apiClient } from "@/app/(customer-facing)/api/api-client";

export function BlogSubmitForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      await apiClient.post("/api/blogs", { title, description, content });
      setDone(true);
      setTitle("");
      setDescription("");
      setContent("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-lg border bg-green-50 p-6 text-green-800">
        Thanks! Your post was submitted for review.
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-lg border bg-white p-6">
      <input className="input" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <textarea className="input" rows={2} placeholder="Short description" value={description} onChange={(e) => setDescription(e.target.value)} />
      <textarea className="input" rows={8} placeholder="Write your post…" value={content} onChange={(e) => setContent(e.target.value)} required />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={pending} className="rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark disabled:opacity-60">
        {pending ? "Submitting…" : "Submit for review"}
      </button>
    </form>
  );
}
