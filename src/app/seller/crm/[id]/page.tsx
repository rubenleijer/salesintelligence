"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency, formatDate } from "@/lib/utils";

type Customer = {
  id: string;
  company_name: string;
  contact_name: string | null;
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
    const supabase = createClient();
    await supabase.from("customers").update({ [field]: value, updated_at: new Date().toISOString() }).eq("id", id);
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
    router.push("/seller");
  }

  async function uploadContract(file: File) {
    setUploading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const path = `${user.id}/${id}/${file.name}`;
    const { error } = await supabase.storage.from("contracts").upload(path, file);
    if (!error) {
      await saveField("signed_contract_path", path);
    }
    setUploading(false);
  }

  if (id === "new") {
    return <NewCustomerForm onCreated={(newId) => router.push(`/seller/crm/${newId}`)} />;
  }

  if (!customer) return <div className="p-8 text-center text-[#86868b]">Laddar...</div>;

  return (
    <div className="mx-auto max-w-lg px-5 pt-6 pb-8">
      <Link href="/seller" className="text-[13px] font-medium text-[#5856d6]">
        Tillbaka till CRM
      </Link>

      <div className="mt-4 flex items-start justify-between gap-4">
        <h1 className="text-[24px] font-bold text-[#1d1d1f]">{customer.company_name}</h1>
        <button
          type="button"
          onClick={deleteCustomer}
          className="shrink-0 rounded-full border border-[#ff3b30]/30 px-4 py-1.5 text-[12px] font-medium text-[#ff3b30]"
        >
          Ta bort
        </button>
      </div>

      <div className="mt-6 space-y-4">
        <Field label="Fas (0–4)">
          <select
            value={customer.phase}
            onChange={(e) => saveField("phase", parseInt(e.target.value))}
            className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
          >
            {["Lead", "Kvalificerad", "Demo", "Förhandling", "Stängd"].map((l, i) => (
              <option key={i} value={i}>Fas {i}: {l}</option>
            ))}
          </select>
        </Field>

        <Field label="Status">
          <input
            defaultValue={customer.status}
            onBlur={(e) => saveField("status", e.target.value)}
            className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
          />
        </Field>

        <Field label="Affärsvärde">
          <input
            type="number"
            defaultValue={customer.value}
            onBlur={(e) => saveField("value", parseInt(e.target.value))}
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

        <Field label="Nästa möte">
          <input
            type="datetime-local"
            defaultValue={customer.next_meeting ? String(customer.next_meeting).slice(0, 16) : ""}
            onBlur={(e) => saveField("next_meeting", e.target.value ? new Date(e.target.value).toISOString() : null)}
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
            <p className="mt-1 text-[12px] text-[#34c759]">Uppladdat till molnlagring</p>
          )}
          {uploading && <p className="mt-1 text-[12px] text-[#86868b]">Laddar upp...</p>}
        </Field>
      </div>

      <div className="mt-8">
        <h2 className="text-[17px] font-semibold text-[#1d1d1f]">Anteckningar</h2>
        <div className="mt-3 flex gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Skriv en anteckning..."
            className="flex-1 rounded-xl border border-black/[0.08] px-4 py-2.5 text-[15px]"
          />
          <button onClick={addNote} className="rounded-xl bg-[#5856d6] px-4 text-[13px] font-medium text-white">
            Spara
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {notes.map((n) => (
            <div key={n.id} className="rounded-xl bg-white p-3 text-[13px]" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
              <p className="text-[#1d1d1f]">{n.content}</p>
              <p className="mt-1 text-[11px] text-[#aeaeb2]">{formatDate(n.created_at)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-[13px] font-medium text-[#86868b]">{label}</label>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function NewCustomerForm({ onCreated }: { onCreated: (id: string) => void }) {
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [value, setValue] = useState(0);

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
        contact_name: contactName,
        value,
        phase: 0,
        status: "Ny lead",
      })
      .select("id")
      .single();

    if (data) onCreated(data.id);
  }

  return (
    <div className="mx-auto max-w-lg px-5 pt-6">
      <h1 className="text-[24px] font-bold text-[#1d1d1f]">Ny kund</h1>
      <form onSubmit={handleCreate} className="mt-6 space-y-4">
        <Field label="Företagsnamn">
          <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} required
            className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]" />
        </Field>
        <Field label="Kontaktperson">
          <input value={contactName} onChange={(e) => setContactName(e.target.value)}
            className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]" />
        </Field>
        <Field label="Uppskattat värde">
          <input type="number" value={value} onChange={(e) => setValue(parseInt(e.target.value))}
            className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]" />
        </Field>
        <button type="submit" className="w-full rounded-xl bg-[#5856d6] py-3 text-[15px] font-semibold text-white">
          Skapa kund
        </button>
      </form>
    </div>
  );
}
