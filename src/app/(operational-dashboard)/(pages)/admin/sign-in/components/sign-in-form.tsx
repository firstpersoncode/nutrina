"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSignIn } from "@/app/(operational-dashboard)/api/admin/auth/services/client";
import { safeInternalPath } from "@/app/(operational-dashboard)/lib/safe-redirect";

export function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const signIn = useSignIn();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await signIn.mutateAsync({ username, password });
      const redirectTo = safeInternalPath(params.get("redirect"), "/admin");
      router.replace(redirectTo);
      router.refresh();
    } catch {
      // error surfaced below via signIn.error
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">Username</label>
        <input
          className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-brand"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Password</label>
        <input
          type="password"
          className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-brand"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </div>

      {signIn.isError && (
        <p className="text-sm text-red-600">{signIn.error.message}</p>
      )}

      <button
        type="submit"
        disabled={signIn.isPending}
        className="w-full rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {signIn.isPending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
