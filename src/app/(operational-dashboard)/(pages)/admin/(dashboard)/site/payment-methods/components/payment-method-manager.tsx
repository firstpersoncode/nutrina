"use client";

import { useState } from "react";
import {
  usePaymentMethods,
  useCreatePaymentMethod,
  type PaymentMethodRow,
  type PaymentMethodInput,
} from "@/app/(operational-dashboard)/api/admin/payment-methods/(routes)/client";
import {
  useUpdatePaymentMethod,
  useDeletePaymentMethod,
} from "@/app/(operational-dashboard)/api/admin/payment-methods/(routes)/[id]/client";
import { Modal } from "@/app/(operational-dashboard)/components/modal";

export function PaymentMethodManager({ initial }: { initial?: PaymentMethodRow[] }) {
  const { data } = usePaymentMethods(initial);
  const methods = data ?? initial ?? [];
  const createMut = useCreatePaymentMethod();
  const deleteMut = useDeletePaymentMethod();
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div className="space-y-4">
      <button
        onClick={() => setShowCreate((v) => !v)}
        className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
      >
        New bank account
      </button>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New bank account">
        <MethodForm
          pending={createMut.isPending}
          error={createMut.error?.message}
          onCancel={() => setShowCreate(false)}
          onSubmit={async (v) => { await createMut.mutateAsync(v); setShowCreate(false); }}
        />
      </Modal>

      <div className="space-y-2">
        {methods.length === 0 && <p className="text-sm text-gray-500">No payment methods yet.</p>}
        {methods.map((m) => (
          <MethodRow key={m.id} method={m} onDelete={() => deleteMut.mutate(m.id)} />
        ))}
      </div>
    </div>
  );
}

function MethodRow({ method, onDelete }: { method: PaymentMethodRow; onDelete: () => void }) {
  const [editing, setEditing] = useState(false);
  const updateMut = useUpdatePaymentMethod(method.id);

  return (
    <div className="flex items-start justify-between rounded-lg border bg-white p-4 text-sm">
      <Modal open={editing} onClose={() => setEditing(false)} title="Edit bank account">
        <MethodForm
          initial={method}
          pending={updateMut.isPending}
          error={updateMut.error?.message}
          onCancel={() => setEditing(false)}
          onSubmit={async (v) => { await updateMut.mutateAsync(v); setEditing(false); }}
        />
      </Modal>
      <div>
        <div className="font-medium">
          {method.bankName}
          {!method.isActive && <span className="ml-2 rounded bg-gray-200 px-1.5 py-0.5 text-xs">inactive</span>}
        </div>
        <div className="text-gray-600">{method.accountName} · <span className="font-mono">{method.accountNumber}</span></div>
        {method.note && <div className="text-xs text-gray-400">{method.note}</div>}
      </div>
      <div className="flex gap-3">
        <button onClick={() => updateMut.mutate({ isActive: !method.isActive })} className="text-brand-dark hover:underline">
          {method.isActive ? "Deactivate" : "Activate"}
        </button>
        <button onClick={() => setEditing(true)} className="text-brand-dark hover:underline">Edit</button>
        <button onClick={() => { if (confirm(`Delete ${method.bankName}?`)) onDelete(); }} className="text-red-600 hover:underline">Delete</button>
      </div>
    </div>
  );
}

function MethodForm({
  initial, onSubmit, onCancel, pending, error,
}: {
  initial?: PaymentMethodRow;
  onSubmit: (v: PaymentMethodInput) => void;
  onCancel: () => void;
  pending: boolean;
  error?: string;
}) {
  const [bankName, setBankName] = useState(initial?.bankName ?? "");
  const [accountName, setAccountName] = useState(initial?.accountName ?? "");
  const [accountNumber, setAccountNumber] = useState(initial?.accountNumber ?? "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ bankName, accountName, accountNumber, note: note || undefined, sortOrder: Number(sortOrder) || 0 });
      }}
      className="grid grid-cols-1 gap-3 rounded-lg border bg-white p-4 md:grid-cols-2"
    >
      <input className="input" placeholder="Bank name (e.g. BCA)" value={bankName} onChange={(e) => setBankName(e.target.value)} required />
      <input className="input" placeholder="Account name" value={accountName} onChange={(e) => setAccountName(e.target.value)} required />
      <input className="input" placeholder="Account number" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} required />
      <input className="input" type="number" placeholder="Sort order" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
      <input className="input md:col-span-2" placeholder="Note / instructions (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex gap-2 md:col-span-2">
        <button disabled={pending} className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60">
          {pending ? "Saving…" : initial ? "Update" : "Create"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50">Cancel</button>
      </div>
      {error && <p className="col-span-full text-sm text-red-600">{error}</p>}
    </form>
  );
}
