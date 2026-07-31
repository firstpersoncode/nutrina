/**
 * Template scaffolder.
 *
 *   yarn new:template                      # interactive
 *   yarn new:template pages pricing        # positional
 *   yarn new:template --group=blog --name=blog-recipe
 *
 * Generates, for one template:
 *   1. the customer-facing render component, always as a folder (mirroring
 *      pages/page-contact):
 *        (customer-facing)/templates/<feDir>/<name>/index.tsx
 *        (customer-facing)/templates/<feDir>/<name>/components/<base>-form.tsx
 *      and registers it in that group's index.ts render registry.
 *   2. the operational-dashboard field structure
 *        (operational-dashboard)/templates/<beDir>/<name>.ts
 *      and registers it in that group's index.ts developer registry.
 *
 * The dynamic-form component is scaffolded only for groups whose render
 * registry passes `formConfig`/`slug` (pages, features) — `useDynamicForm`
 * accepts entityType "page" | "feature" only. Blog/product/promo templates get
 * the folder layout without a form.
 *
 * Flags:
 *   --no-form       skip the dynamic-form component and its wiring
 *   --no-dashboard  skip the dashboard structure file + registration
 *   --force         overwrite existing files
 *   --dry-run       print planned changes without writing
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

const ROOT = join(dirname(new URL(import.meta.url).pathname), '..');
const FE = join(ROOT, 'src/app/(customer-facing)/templates');
const BE = join(ROOT, 'src/app/(operational-dashboard)/templates');

type GroupKey = 'blog' | 'pages' | 'products' | 'promo' | 'features';

interface GroupSpec {
  /** folder under the customer-facing templates dir */
  feDir: string;
  /** render registry const in that folder's index.ts */
  feRegistry: string;
  /** folder under the operational-dashboard templates dir */
  beDir: string;
  /** structure registry const in that folder's index.ts */
  beRegistry: string;
  /** required template-name prefix, e.g. "page-" */
  prefix: string;
  /** props the scaffolded component destructures */
  destructure: string[];
  /** full props type body, including props the scaffold leaves unused */
  propsType: string;
  /** type-only imports the component needs */
  imports: string[];
  /** note rendered above the component about props it does not destructure */
  propsNote?: string;
  /**
   * `useDynamicForm` entityType for this group, or null when the group's
   * registry does not pass formConfig/slug (no dynamic form possible).
   */
  formEntity: 'page' | 'feature' | null;
}

const GROUPS: Record<GroupKey, GroupSpec> = {
  blog: {
    feDir: 'blog',
    feRegistry: 'BLOG_TEMPLATES',
    beDir: 'blog-templates',
    beRegistry: 'BLOG_TEMPLATES',
    prefix: 'blog-',
    destructure: ['blog', 'content'],
    propsType: ['  blog: BlogMeta;', '  content: Record<string, unknown>;'].join('\n'),
    imports: [`import type { BlogMeta } from '@/app/(customer-facing)/templates/blog';`],
    formEntity: null,
  },
  pages: {
    feDir: 'pages',
    feRegistry: 'PAGE_TEMPLATES',
    beDir: 'page-templates',
    beRegistry: 'TEMPLATES',
    prefix: 'page-',
    destructure: ['content', 'formConfig', 'slug'],
    propsType: [
      '  content: Record<string, unknown>;',
      '  formConfig?: FormConfig;',
      '  slug?: string;',
    ].join('\n'),
    imports: [`import type { FormConfig } from '@/db/schema';`],
    formEntity: 'page',
  },
  products: {
    feDir: 'products',
    feRegistry: 'PRODUCT_TEMPLATES',
    beDir: 'product-templates',
    beRegistry: 'PRODUCT_TEMPLATES',
    prefix: 'product-',
    destructure: ['product', 'content'],
    propsType: ['  product: ProductWithPromo;', '  content: Record<string, unknown>;'].join('\n'),
    imports: [
      `import type { ProductWithPromo } from '@/app/(customer-facing)/api/repositories/types';`,
    ],
    formEntity: null,
  },
  promo: {
    feDir: 'promo',
    feRegistry: 'PROMO_TEMPLATES',
    beDir: 'promo-templates',
    beRegistry: 'PROMO_TEMPLATES',
    prefix: 'promo-',
    destructure: ['promo', 'content'],
    propsType: ['  promo: PublicPromo;', '  content: Record<string, unknown>;'].join('\n'),
    imports: [
      `import type { PublicPromo } from '@/app/(customer-facing)/api/repositories/types';`,
    ],
    formEntity: null,
  },
  features: {
    feDir: 'features',
    feRegistry: 'FEATURE_TEMPLATES',
    beDir: 'feature-templates',
    beRegistry: 'TEMPLATES',
    prefix: 'feature-',
    // `params`/`searchParams` are available but left out of the destructure so
    // the scaffold has no unused bindings.
    destructure: ['content', 'formConfig', 'slug'],
    propsType: [
      '  content: Record<string, unknown>;',
      '  params: Promise<{ slug: string[] }>;',
      '  searchParams?: Promise<Record<string, string | undefined>>;',
      '  formConfig?: FormConfig;',
      '  slug?: string;',
    ].join('\n'),
    imports: [`import type { FormConfig } from '@/db/schema';`],
    propsNote:
      '// `params` and `searchParams` are also passed (both Promises — await them\n' +
      '// in an async component) when this feature needs the route segments.',
    formEntity: 'feature',
  },
};

const GROUP_KEYS = Object.keys(GROUPS) as GroupKey[];

/* ------------------------------------------------------------------ helpers */

function die(msg: string): never {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}

/** "page-pricing-plans" -> "PagePricingPlans" */
const pascal = (s: string) =>
  s
    .split(/[^a-z0-9]+/i)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join('');

/** "page-pricing-plans" -> "PAGE_PRICING_PLANS" */
const constant = (s: string) => s.replace(/[^a-z0-9]+/gi, '_').toUpperCase();

/** "page-pricing-plans" -> "pricing-plans" (group prefix stripped) */
const baseName = (name: string, prefix: string) => name.slice(prefix.length) || name;

/** "page-pricing-plans" -> "Pricing Plans" */
const humanLabel = (name: string, prefix: string) =>
  baseName(name, prefix)
    .split('-')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');

/** Match the quote style already used in a file so diffs stay clean. */
const quoteOf = (src: string) => {
  const single = (src.match(/import\('\.\//g) ?? []).length + (src.match(/from '/g) ?? []).length;
  const double = (src.match(/import\("\.\//g) ?? []).length + (src.match(/from "/g) ?? []).length;
  return double > single ? '"' : "'";
};

/**
 * Insert `line` as the last entry of the object literal opened by the
 * `export const <name> ... = {` declaration. The object's closing brace is the
 * first `\n};` after the declaration, which holds for every registry here
 * (nested braces inside the generic are indented, never at column 0).
 */
function insertIntoRegistry(src: string, registry: string, line: string, file: string) {
  const decl = src.indexOf(`export const ${registry}`);
  if (decl === -1) die(`could not find \`export const ${registry}\` in ${file}`);
  const close = src.indexOf('\n};', decl);
  if (close === -1) die(`could not find the end of \`${registry}\` in ${file}`);
  return `${src.slice(0, close)}\n${line}${src.slice(close)}`;
}

/** Append an import after the last top-level import line. */
function appendImport(src: string, line: string) {
  const imports = [...src.matchAll(/^import .*?;$/gms)];
  if (!imports.length) return `${line}\n${src}`;
  const last = imports[imports.length - 1];
  const end = last.index! + last[0].length;
  return `${src.slice(0, end)}\n${line}${src.slice(end)}`;
}

/* -------------------------------------------------------------- file bodies */

function renderComponent(name: string, spec: GroupSpec, withForm: boolean) {
  const comp = `${pascal(name)}Template`;
  const contentType = `${pascal(name)}Content`;
  const label = humanLabel(name, spec.prefix);
  const base = baseName(name, spec.prefix);
  const formComp = `${pascal(base)}Form`;

  const imports = [
    ...spec.imports,
    ...(withForm ? [`import { ${formComp} } from './components/${base}-form';`] : []),
  ].join('\n');

  const formBlock = withForm
    ? `
      {/* Admin-authored dynamic form (FormConfig on this ${spec.formEntity}).
          Renders nothing until an editor marks it visible and adds fields. */}
      {slug && <${formComp} formConfig={formConfig} slug={slug} />}
`
    : '';

  return `${imports}\n\ntype ${contentType} = {
  title?: string;
  body?: string;
};

${spec.propsNote ? `${spec.propsNote}\n` : ''}export default function ${comp}({
${spec.destructure.map((n) => `  ${n},`).join('\n')}
}: {
${spec.propsType}
}) {
  const c = (content ?? {}) as ${contentType};

  return (
    <div className='mx-auto max-w-3xl px-4 py-12'>
      {/* TODO: build the ${label} template. Content keys come from the dashboard
          structure in (operational-dashboard)/templates/${spec.beDir}/${name}.ts —
          keep the two in sync. */}
      {c.title && <h1 className='text-4xl font-bold tracking-tight'>{c.title}</h1>}
      {c.body && (
        <p className='mt-4 whitespace-pre-line leading-relaxed text-gray-600'>{c.body}</p>
      )}
${formBlock}    </div>
  );
}
`;
}

function formComponent(name: string, spec: GroupSpec) {
  const base = baseName(name, spec.prefix);
  const comp = `${pascal(base)}Form`;
  const label = humanLabel(name, spec.prefix);

  return `'use client';

import { useDynamicForm } from '@/app/(customer-facing)/lib/use-dynamic-form';
import { DynamicFormField } from '@/app/(customer-facing)/components/dynamic-form-field';
import type { FormConfig } from '@/db/schema';

/**
 * ${label}'s own dynamic-form UI. \`useDynamicForm\` is headless — all markup and
 * styling below belong to this template, so restyle freely.
 *
 * \`formConfig.displayMode\` ('inline' | 'dialog') is available if this template
 * should present the form in a modal instead of inline.
 */
export function ${comp}({
  formConfig,
  slug,
}: {
  formConfig?: FormConfig;
  slug: string;
}) {
  const form = useDynamicForm({ formConfig, entityType: '${spec.formEntity}', slug });
  if (!formConfig?.visible || !form.fields.length) return null;

  if (form.status === 'success') {
    return (
      <p className='mt-8 text-sm text-green-700'>Thanks — your submission was received.</p>
    );
  }

  return (
    <form onSubmit={form.submit} className='mt-8 space-y-4 rounded-2xl border bg-white p-6 text-left'>
      {form.fields.map((f) => (
        <label key={f.id} className='block space-y-1'>
          <span className='block text-sm font-medium text-gray-700'>
            {f.label}
            {f.required && <span className='text-red-600'> *</span>}
          </span>
          <DynamicFormField
            field={f}
            value={form.values[f.key]}
            onChange={(v) => form.setValue(f.key, v)}
            onUploadFile={(file) => form.uploadFile(f.key, file)}
            uploading={form.uploading[f.key]}
            className='input'
          />
        </label>
      ))}
      {form.status === 'error' && form.error && (
        <p className='text-sm text-red-600'>{form.error}</p>
      )}
      <button
        disabled={form.status === 'submitting'}
        className='rounded-full bg-brand px-8 py-3 font-medium text-white transition hover:bg-brand-dark disabled:opacity-60'
      >
        {form.status === 'submitting' ? 'Sending…' : 'Send'}
      </button>
    </form>
  );
}
`;
}

function structureFile(name: string, spec: GroupSpec) {
  const typesImport =
    spec.beDir === 'page-templates'
      ? `import type { TemplateStructure } from './types';`
      : `import type { TemplateStructure } from '../page-templates/types';`;

  return `${typesImport}

export const NAME = '${name}';

// ${humanLabel(name, spec.prefix)}: describe the editable content fields here.
// Every key must be read by the matching render component in
// (customer-facing)/templates/${spec.feDir}/${name}/index.tsx.
// NOTE: the dynamic form is NOT declared here — its fields are authored per
// entity via FormConfig in the dashboard editor, not per template.
export const STRUCTURE: TemplateStructure = {
  name: NAME,
  label: '${humanLabel(name, spec.prefix)}',
  fields: [
    { type: 'text', key: 'title', label: 'Title' },
    { type: 'textarea', key: 'body', label: 'Body' },
  ],
};
`;
}

/* -------------------------------------------------------------------- input */

interface Args {
  group?: string;
  name?: string;
  form: boolean;
  dashboard: boolean;
  force: boolean;
  dryRun: boolean;
}

function parseArgs(argv: string[]): Args {
  const out: Args = { form: true, dashboard: true, force: false, dryRun: false };
  const positional: string[] = [];

  for (const arg of argv) {
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const [flag, value] = arg.replace(/^--/, '').split('=');
    switch (flag) {
      case 'group':
        out.group = value;
        break;
      case 'name':
        out.name = value;
        break;
      case 'no-form':
        out.form = false;
        break;
      case 'no-dashboard':
        out.dashboard = false;
        break;
      case 'force':
        out.force = true;
        break;
      case 'dry-run':
        out.dryRun = true;
        break;
      case 'help':
        console.log(
          [
            '',
            'Usage: yarn new:template [group] [name] [flags]',
            '',
            `  group   one of: ${GROUP_KEYS.join(', ')}`,
            '  name    kebab-case, auto-prefixed per group (e.g. pricing -> page-pricing)',
            '',
            'Flags: --no-form --no-dashboard --force --dry-run',
            '',
            'Every template is scaffolded as <name>/index.tsx plus a components/',
            'folder. pages and features templates also get a dynamic-form client',
            'component wired into the template.',
            '',
          ].join('\n'),
        );
        process.exit(0);
      default:
        die(`unknown flag --${flag}`);
    }
  }

  out.group ??= positional[0];
  out.name ??= positional[1];
  return out;
}

async function prompt(args: Args) {
  const rl = createInterface({ input: stdin, output: stdout });
  try {
    let group = args.group;
    while (!group || !(group in GROUPS)) {
      if (group) console.log(`  "${group}" is not a template group.`);
      console.log(`\nTemplate groups: ${GROUP_KEYS.map((g, i) => `${i + 1}) ${g}`).join('  ')}`);
      const answer = (await rl.question('Group: ')).trim();
      group = /^[1-5]$/.test(answer) ? GROUP_KEYS[Number(answer) - 1] : answer;
    }

    const spec = GROUPS[group as GroupKey];
    let name = args.name;
    while (!name) {
      name = (
        await rl.question(`Template name (prefix "${spec.prefix}" added if missing): `)
      ).trim();
    }
    return { group: group as GroupKey, name };
  } finally {
    rl.close();
  }
}

/* --------------------------------------------------------------------- main */

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const { group, name: rawName } = await prompt(args);
  const spec = GROUPS[group];

  let name = rawName
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) die(`"${rawName}" is not a valid kebab-case name`);
  if (!name.startsWith(spec.prefix)) name = `${spec.prefix}${name}`;

  const withForm = args.form && spec.formEntity !== null;
  if (args.form && !withForm) {
    console.log(
      `\nℹ ${group} templates receive no formConfig/slug props — skipping the dynamic form.`,
    );
  }

  const base = baseName(name, spec.prefix);
  const feDir = join(FE, spec.feDir, name);
  const fePath = join(feDir, 'index.tsx');
  const formPath = join(feDir, 'components', `${base}-form.tsx`);
  const bePath = join(BE, spec.beDir, `${name}.ts`);
  const feIndexPath = join(FE, spec.feDir, 'index.ts');
  const beIndexPath = join(BE, spec.beDir, 'index.ts');

  // Refuse to clobber. A pre-existing flat `<name>.tsx` also blocks, since it
  // would shadow the folder in the `./<name>` import.
  const flatTwin = join(FE, spec.feDir, `${name}.tsx`);
  for (const p of [
    fePath,
    flatTwin,
    ...(withForm ? [formPath] : []),
    ...(args.dashboard ? [bePath] : []),
  ]) {
    if (existsSync(p) && !args.force) {
      die(`${relative(ROOT, p)} already exists — pass --force to overwrite`);
    }
  }

  const feIndex = readFileSync(feIndexPath, 'utf8');
  const beIndex = args.dashboard ? readFileSync(beIndexPath, 'utf8') : '';
  const alreadyFe = new RegExp(`['"]${name}['"]\\s*:`).test(feIndex);
  const alreadyBe = args.dashboard && new RegExp(`from ['"]\\./${name}['"]`).test(beIndex);

  // Registry edits.
  const q = quoteOf(feIndex);
  const feEntry = `  ${q}${name}${q}: dynamic(() => import(${q}./${name}${q})),`;
  const nextFeIndex = alreadyFe
    ? feIndex
    : insertIntoRegistry(feIndex, spec.feRegistry, feEntry, relative(ROOT, feIndexPath));

  let nextBeIndex = beIndex;
  if (args.dashboard && !alreadyBe) {
    const c = constant(name);
    const bq = quoteOf(beIndex);
    nextBeIndex = appendImport(
      beIndex,
      `import { NAME as ${c}, STRUCTURE as ${c}_T } from ${bq}./${name}${bq};`,
    );
    nextBeIndex = insertIntoRegistry(
      nextBeIndex,
      spec.beRegistry,
      `  [${c}]: ${c}_T,`,
      relative(ROOT, beIndexPath),
    );
  }

  const writes: [string, string][] = [
    [fePath, renderComponent(name, spec, withForm)],
    ...(withForm ? ([[formPath, formComponent(name, spec)]] as [string, string][]) : []),
    [feIndexPath, nextFeIndex],
    ...(args.dashboard
      ? ([
          [bePath, structureFile(name, spec)],
          [beIndexPath, nextBeIndex],
        ] as [string, string][])
      : []),
  ];

  if (args.dryRun) {
    console.log(`\n[dry-run] ${group} / ${name}\n`);
    for (const [p] of writes) console.log(`  would write  ${relative(ROOT, p)}`);
    console.log(`\n  render registry entry: ${feEntry.trim()}\n`);
    return;
  }

  for (const [p, body] of writes) {
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, body, 'utf8');
  }
  mkdirSync(join(feDir, 'components'), { recursive: true });

  console.log(`\n✔ ${group} template "${name}" scaffolded\n`);
  console.log(`  component  ${relative(ROOT, fePath)}`);
  if (withForm) console.log(`  form       ${relative(ROOT, formPath)}`);
  if (args.dashboard) console.log(`  structure  ${relative(ROOT, bePath)}`);
  console.log(
    `  registered ${relative(ROOT, feIndexPath)}${alreadyFe ? ' (already present)' : ''}${
      args.dashboard
        ? `, ${relative(ROOT, beIndexPath)}${alreadyBe ? ' (already present)' : ''}`
        : ''
    }`,
  );
  console.log(
    `\nNext: add fields to the structure file, then read them in the component.\n` +
      `Editors pick "${name}" from the ${group} template dropdown${
        withForm ? `, and its dynamic form fields come from the entity's Form tab.` : '.'
      }\n`,
  );
}

main().catch((err) => die(err instanceof Error ? err.message : String(err)));
