"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { CRM_PHASES, getPhase, defaultStatusForPhase, phaseHasStatus } from "@/lib/seller-crm";
import { formatCurrency, formatDate } from "@/lib/utils";

type Customer = {
  id: string;
  company_name: string;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  phase: number;
  status: string;
  value: number;
  contract_months: number | null;
  next_meeting: string | null;
  calendar_provider: string | null;
  signed_contract_path: string | null;
};

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<{ id: string; content: string; created_at: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id && id !== "new") loadCustomer();
  }, [id]);

  async function loadCustomer() {
    const supabase = createClient();
    const { data } = await supabase.from("customers").select("*").eq("id", id).single();
    if (data) setCustomer(data);

    const { data: noteData } = await supabase
      .from("customer_notes")
      .select("*")
      .eq("customer_id", id)
      .order("created_at", { ascending: false });
    if (noteData) setNotes(noteData);
  }

  async function saveField(field: string, value: unknown) {
    setSaving(true);
    const supabase = createClient();
    const updates: Record<string, unknown> = {
      [field]: value,
      updated_at: new Date().toISOString(),
    };
    if (field === "phase" && value === 4) {
      updates.closed_at = new Date().toISOString();
    }
    await supabase.from("customers").update(updates).eq("id", id);
    await loadCustomer();
    setSaving(false);
  }

  async function changePhase(phase: number) {
    const status = defaultStatusForPhase(phase, customer!.status);
    const supabase = createClient();
    await supabase
      .from("customers")
      .update({
        phase,
        status,
        updated_at: new Date().toISOString(),
        ...(phase === 4 ? { closed_at: new Date().toISOString() } : {}),
      })
      .eq("id", id);
    loadCustomer();
  }

  async function addNote() {
    if (!note.trim()) return;
    const supabase = createClient();
    await supabase.from("customer_notes").insert({ customer_id: id, content: note });
    setNote("");
    loadCustomer();
  }

  async function deleteCustomer() {
    if (!confirm("Ta bort den här kunden?")) return;
    const supabase = createClient();
    await supabase.from("customers").delete().eq("id", id);
    router.push("/seller/crm");
  }

  async function uploadContract(file: File) {
    setUploading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const path = `${user.id}/${id}/${file.name}`;
    const { error } = await supabase.storage.from("contracts").upload(path, file);
    if (!error) await saveField("signed_contract_path", path);
    setUploading(false);
  }

  if (id === "new") {
    return <NewCustomerForm onCreated={(newId) => router.push(`/seller/crm/${newId}`)} />;
  }

  if (!customer) {
    return <div className="flex min-h-[40vh] items-center justify-center text-[#86868b]">Laddar...</div>;
  }

  const phase = getPhase(customer.phase);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-28 md:px-8 md:pb-12">
      <Link href="/seller/crm" className="text-[13px] font-medium text-[#2B328C] hover:underline">
        ← Tillbaka till CRM
      </Link>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
              style={{ backgroundColor: phase.accent }}
            >
              {phase.label}
            </span>
            {saving && <span className="text-[11px] text-[#86868b]">Sparar...</span>}
          </div>
          <h1 className="mt-2 text-[26px] font-bold tracking-tight text-[#1d1d1f] md:text-[32px]">
            {customer.company_name}
          </h1>
          {customer.contact_name && (
            <p className="mt-1 text-[15px] text-[#86868b]">{customer.contact_name}</p>
          )}
        </div>
        <p className="text-[24px] font-bold text-[#151414] md:text-[28px]">
          {formatCurrency(customer.value)}
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-black/[0.06] bg-white p-5">
          <h2 className="text-[15px] font-semibold text-[#1d1d1f]">Affär</h2>

          <Field label="Fas">
            <div className="flex flex-wrap gap-2">
              {CRM_PHASES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => changePhase(p.id)}
                  className={`rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors ${
                    customer.phase === p.id
                      ? "text-white"
                      : "bg-black/[0.04] text-[#86868b] hover:bg-black/[0.08]"
                  }`}
                  style={
                    customer.phase === p.id ? { backgroundColor: p.accent } : undefined
                  }
                >
                  {p.label}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Status">
            <select
              value={customer.status}
              onChange={(e) => saveField("status", e.target.value)}
              className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-3 text-[15px]"
            >
              {phase.statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
              {!phaseHasStatus(phase.id, customer.status) && (
                <option value={customer.status}>{customer.status}</option>
              )}
            </select>
          </Field>

          <Field label="Förväntat värde (kr)">
            <input
              type="number"
              defaultValue={customer.value}
              onBlur={(e) => saveField("value", parseInt(e.target.value) || 0)}
              className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
            />
          </Field>

          <Field label="Avtalstid (månader)">
            <input
              type="number"
              defaultValue={customer.contract_months ?? ""}
              onBlur={(e) => saveField("contract_months", parseInt(e.target.value) || null)}
              className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
            />
          </Field>
        </div>

        <div className="space-y-4 rounded-2xl border border-black/[0.06] bg-white p-5">
          <h2 className="text-[15px] font-semibold text-[#1d1d1f]">Kontakt & möten</h2>

          <Field label="Kontaktperson">
            <input
              defaultValue={customer.contact_name ?? ""}
              onBlur={(e) => saveField("contact_name", e.target.value || null)}
              className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
            />
          </Field>

          <Field label="E-post">
            <input
              type="email"
              defaultValue={customer.contact_email ?? ""}
              onBlur={(e) => saveField("contact_email", e.target.value || null)}
              className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
            />
          </Field>

          <Field label="Nästa möte">
            <input
              type="datetime-local"
              defaultValue={customer.next_meeting ? String(customer.next_meeting).slice(0, 16) : ""}
              onBlur={(e) =>
                saveField(
                  "next_meeting",
                  e.target.value ? new Date(e.target.value).toISOString() : null
                )
              }
              className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
            />
          </Field>

          <Field label="Kalender">
            <select
              value={customer.calendar_provider ?? ""}
              onChange={(e) => saveField("calendar_provider", e.target.value || null)}
              className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
            >
              <option value="">Välj kalender</option>
              <option value="google">Google Calendar</option>
              <option value="apple">Apple Calendar</option>
              <option value="microsoft">Microsoft Outlook</option>
            </select>
          </Field>

          <Field label="Påskrivet avtal">
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => e.target.files?.[0] && uploadContract(e.target.files[0])}
              className="w-full text-[13px]"
            />
            {customer.signed_contract_path && (
              <p className="mt-1 text-[12px] text-[#34c759]">Uppladdat</p>
            )}
            {uploading && <p className="mt-1 text-[12px] text-[#86868b]">Laddar upp...</p>}
          </Field>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-black/[0.06] bg-white p-5">
        <h2 className="text-[15px] font-semibold text-[#1d1d1f]">Anteckningar</h2>
        <div className="mt-3 flex gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Skriv en anteckning..."
            className="flex-1 rounded-xl border border-black/[0.08] px-4 py-2.5 text-[15px]"
            onKeyDown={(e) => e.key === "Enter" && addNote()}
          />
          <button
            onClick={addNote}
            className="rounded-xl bg-[#151414] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#2B328C]"
          >
            Spara
          </button>
        </div>
        <div className="mt-4 space-y-2">
          {notes.map((n) => (
            <div
              key={n.id}
              className="rounded-xl bg-[#fbfbfd] px-4 py-3 text-[14px]"
            >
              <p className="text-[#1d1d1f]">{n.content}</p>
              <p className="mt-1 text-[11px] text-[#aeaeb2]">{formatDate(n.created_at)}</p>
            </div>
          ))}
          {!notes.length && (
            <p className="text-[13px] text-[#aeaeb2]">Inga anteckningar ännu.</p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={deleteCustomer}
        className="mt-8 w-full rounded-xl border border-[#ff3b30]/25 py-3 text-[14px] font-medium text-[#ff3b30] hover:bg-[#ff3b30]/5 sm:w-auto sm:px-8"
      >
        Ta bort kund
      </button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-[12px] font-medium text-[#86868b]">{label}</label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function NewCustomerForm({ onCreated }: { onCreated: (id: string) => void }) {
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [value, setValue] = useState("");

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("customers")
      .insert({
        seller_id: user.id,
        company_name: companyName,
        contact_name: contactName || null,
        value: parseInt(value) || 0,
        phase: 0,
        status: "Ny lead",
      })
      .select("id")
      .single();

    if (data) onCreated(data.id);
  }

  return (
    <div className="mx-auto max-w-lg px-4 pt-6 md:px-8">
      <Link href="/seller/crm" className="text-[13px] font-medium text-[#2B328C]">
        ← Tillbaka
      </Link>
      <h1 className="mt-4 text-[24px] font-bold text-[#1d1d1f]">Ny kund</h1>
      <form onSubmit={handleCreate} className="mt-6 space-y-4">
        <Field label="Företagsnamn">
          <input
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            required
            className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
          />
        </Field>
        <Field label="Kontaktperson">
          <input
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
          />
        </Field>
        <Field label="Förväntat värde">
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
          />
        </Field>
        <button
          type="submit"
          className="w-full rounded-xl bg-[#151414] py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#2B328C]"
        >
          Skapa kund
        </button>
      </form>
    </div>
  );
}
