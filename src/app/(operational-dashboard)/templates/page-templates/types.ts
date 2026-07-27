// Field descriptors that drive the dynamic form builder. Pure data — safe to
// import from client components.

// Catalog entities an "entity" field can reference (by user-facing codes).
export type EntityKind = 'products' | 'promos' | 'blogs';

export type FieldSpec =
  | { type: 'text'; key: string; label: string; default?: string }
  | { type: 'textarea'; key: string; label: string; default?: string }
  | { type: 'number'; key: string; label: string; default?: number }
  | { type: 'image'; key: string; label: string; default?: unknown }
  | {
      type: 'group';
      key: string;
      label: string;
      fields: FieldSpec[];
      default?: unknown;
    }
  | {
      type: 'array';
      key: string;
      label: string;
      itemLabel?: string;
      fields: FieldSpec[];
      default?: unknown;
    }
  // One or more catalog entities, stored self-describing as
  // { __entity: kind, codes: string[] } — the customer-facing fetch resolves
  // codes into full records without needing this structure.
  | {
      type: 'entity';
      key: string;
      label: string;
      entity: EntityKind;
      default?: unknown;
    };

export interface TemplateStructure {
  name: string;
  label?: string;
  fields: FieldSpec[];
}
