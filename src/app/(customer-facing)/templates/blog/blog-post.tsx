import Image from "next/image";
import { shortDate } from "@/app/(customer-facing)/lib/format";
import { BlogCommentForm } from "./components/blog-comment-form";
import type { FormConfig } from "@/db/schema";

export interface BlogMeta {
  title: string;
  description: string | null;
  pictures: string[];
  labels: string[];
  publishedAt: Date | string | null;
  slug: string;
  formConfig?: FormConfig;
}

type BlogPostContent = {
  intro?: string;
  sections?: { heading?: string; body?: string; image?: string }[];
  takeaway?: string;
};

export default function BlogPostTemplate({
  blog,
  content,
}: {
  blog: BlogMeta;
  content: Record<string, unknown>;
}) {
  const c = (content ?? {}) as BlogPostContent;
  const sections = Array.isArray(c.sections) ? c.sections : [];
  const cover = blog.pictures[0];

  return (
    <article className="mx-auto max-w-2xl px-4 py-12">
      <header>
        {blog.publishedAt && (
          <div className="text-sm text-gray-400">{shortDate(blog.publishedAt)}</div>
        )}
        <h1 className="mt-2 text-4xl font-bold tracking-tight">{blog.title}</h1>
        {blog.labels.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {blog.labels.map((l) => (
              <span key={l} className="rounded-full bg-gray-100 px-3 py-0.5 text-xs text-gray-600">{l}</span>
            ))}
          </div>
        )}
      </header>

      {cover && (
        <div className="relative mt-8 aspect-video overflow-hidden rounded-2xl bg-gray-100">
          <Image src={cover} alt={blog.title} fill className="object-cover" priority sizes="(max-width:768px) 100vw, 672px" />
        </div>
      )}

      {c.intro && <p className="mt-8 text-lg leading-relaxed text-gray-700">{c.intro}</p>}

      <div className="mt-10 space-y-10">
        {sections.map((s, i) => (
          <section key={i}>
            {s.heading && <h2 className="text-2xl font-semibold">{s.heading}</h2>}
            {s.body && (
              <p className="mt-3 whitespace-pre-line leading-relaxed text-gray-600">{s.body}</p>
            )}
            {s.image && (
              <div className="relative mt-4 aspect-video overflow-hidden rounded-xl bg-gray-100">
                <Image src={s.image} alt={s.heading ?? "illustration"} fill className="object-cover" sizes="(max-width:768px) 100vw, 672px" />
              </div>
            )}
          </section>
        ))}
      </div>

      {c.takeaway && (
        <aside className="mt-12 rounded-2xl bg-brand/5 p-6 text-center">
          <div className="text-xs font-semibold uppercase tracking-wide text-brand-dark">Key takeaway</div>
          <p className="mt-2 font-medium">{c.takeaway}</p>
        </aside>
      )}

      <BlogCommentForm formConfig={blog.formConfig} slug={blog.slug} />
    </article>
  );
}
