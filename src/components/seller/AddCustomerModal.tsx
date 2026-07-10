"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CRM_PHASES } from "@/lib/seller-crm";

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
};

export function AddCustomerModal({ open, onClose, onCreated }: Props) {
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<string>(CRM_PHASES[0].statuses[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("Du måste vara inloggad.");
      setLoading(false);
      return;
    }

    const { error: insertError } = await supabase.from("customers").insert({
      seller_id: user.id,
      company_name: companyName.trim(),
      contact_name: contactName.trim() || null,
      value: parseInt(value) || 0,
      phase: 0,
      status,
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    setCompanyName("");
    setContactName("");
    setValue("");
    setStatus(CRM_PHASES[0].statuses[0]);
    setLoading(false);
    onCreated();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center">
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-[21px] font-semibold text-[#1d1d1f]">Ny kund</h2>
        <p className="mt-1 text-[14px] text-[#86868b]">
          Läggs till i kolumnen Lead. Dra kortet till rätt fas senare.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Field label="Företagsnamn *">
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
              autoFocus
              className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px] outline-none focus:border-[#2B328C]"
              placeholder="Acme AB"
            />
          </Field>
          <Field label="Kontaktperson">
            <input
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px] outline-none focus:border-[#2B328C]"
              placeholder="Anna Svensson"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Förväntat värde (kr)">
              <input
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px] outline-none focus:border-[#2B328C]"
                placeholder="200000"
              />
            </Field>
            <Field label="Status">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px] outline-none focus:border-[#2B328C]"
              >
                {CRM_PHASES[0].statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          {error && <p className="text-[13px] text-[#ff3b30]">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-black/[0.08] py-3 text-[15px] font-medium"
            >
              Avbryt
            </button>
            <button
              type="submit"
              disabled={loading || !companyName.trim()}
              className="flex-1 rounded-xl bg-[#151414] py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#2B328C] disabled:opacity-40"
            >
              {loading ? "Skapar..." : "Lägg till"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-[12px] font-medium text-[#86868b]">{label}</label>
      <div className="mt-1">{children}</div>
    </div>
  );
}
