// Field descriptors that drive the dynamic form builder. Pure data — safe to
// import from client components.

export type FieldSpec =
  | { type: "text"; key: string; label: string }
  | { type: "textarea"; key: string; label: string }
  | { type: "number"; key: string; label: string }
  | { type: "image"; key: string; label: string }
  | { type: "group"; key: string; label: string; fields: FieldSpec[] }
  | { type: "array"; key: string; label: string; itemLabel?: string; fields: FieldSpec[] };

export interface TemplateStructure {
  name: string;
  label?: string;
  fields: FieldSpec[];
}
