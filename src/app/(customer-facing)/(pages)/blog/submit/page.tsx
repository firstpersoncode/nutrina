import Link from "next/link";
import { getCustomerId } from "@/app/(customer-facing)/lib/customer-session";
import { BlogSubmitForm } from "./components/blog-submit-form";

export const metadata = { title: "Submit a blog post" };

export default async function BlogSubmitPage() {
  const customerId = await getCustomerId();

  if (!customerId) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <h1 className="text-2xl font-semibold">Sign in to submit</h1>
        <p className="mt-2 text-gray-600">Save your info to submit a blog post.</p>
        <Link
          href="/customer-info?redirect=/blog/submit"
          className="mt-4 inline-block rounded-md bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark"
        >
          Enter my info
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-semibold">Submit a blog post</h1>
      <p className="mt-2 text-gray-600">
        Your post will be reviewed by our team before it is published.
      </p>
      <div className="mt-6">
        <BlogSubmitForm />
      </div>
    </div>
  );
}
