"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useQueryCustomer } from "@/app/(customer-facing)/api/services/client.customers";
import { CustomerInfoForm } from "./components/customer-info-form";

type CustomerContent = {
  tagLineExistingUser: string;
  tagLineNewUser: string;
  ctaLabel: string;
};

function PageCustomerTemplate({
  content,
}: {
  content: Record<string, unknown>;
}) {
  const c = content as CustomerContent;
  const sp = useSearchParams();
  const token = sp.get("token");
  const { data } = useQueryCustomer();

  // Token-based auth: redirect to the Route Handler that sets the
  // nutrina_customer cookie, then redirects back here without the token.
  useEffect(() => {
    if (token) {
      const next = "/customer";
      window.location.href = `/api/customer/server/v1/auth/token?token=${encodeURIComponent(token)}&next=${encodeURIComponent(next)}`;
    }
  }, [token]);

  if (token) return null; // waiting for redirect

  const customer = data?.customer ?? null;
  const message = customer ? c.tagLineExistingUser : c.tagLineNewUser;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-semibold">Your information</h1>
      <p className="mt-2 text-gray-600">{message}</p>
      <div className="mt-6">
        <CustomerInfoForm customer={customer} ctaLabel={c.ctaLabel} />
      </div>
    </div>
  );
}

export default PageCustomerTemplate;
