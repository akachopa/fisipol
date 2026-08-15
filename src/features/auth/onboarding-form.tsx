"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/input";
import { completeOnboarding } from "./actions";
import { ROLE_LABEL } from "@/lib/constants";
import type { Role } from "@prisma/client";

const roles: Role[] = ["LECTURER", "STUDENT", "RESEARCHER", "PRACTITIONER", "INSTITUTION_ADMIN"];
const interests = ["Politik", "Kebijakan Publik", "Sosiologi", "Pembangunan", "Lingkungan", "Komunikasi"];

export function OnboardingForm({
  institutions,
  defaultInstitutionId,
  defaultRole,
}: {
  institutions: { id: string; name: string }[];
  defaultInstitutionId: string | null;
  defaultRole: Role;
}) {
  const router = useRouter();
  const { update } = useSession();
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string[]>(["Politik"]);
  const [role, setRole] = useState<Role>(defaultRole);
  const [institutionId, setInstitutionId] = useState(defaultInstitutionId ?? "");

  return (
    <form
      className="card mt-6 p-6"
      action={async (formData) => {
        formData.set("interests", JSON.stringify(selected));
        formData.set("role", role);
        formData.set("institutionId", institutionId);
        await completeOnboarding(formData);
        await update({ onboardingCompleted: true, role, institutionId });
        router.push("/workspaces/new");
        router.refresh();
      }}
    >
      {step === 0 && (
        <div>
          <h2 className="font-semibold text-navy">Pilih peran</h2>
          <div className="mt-4 grid gap-2">
            {roles.map((roleOption) => (
              <label key={roleOption} className="flex items-center gap-3 rounded-xl border border-line p-3">
                <input
                  type="radio"
                  name="role"
                  value={roleOption}
                  checked={role === roleOption}
                  onChange={() => setRole(roleOption)}
                />
                <span>{ROLE_LABEL[roleOption]}</span>
              </label>
            ))}
          </div>
        </div>
      )}
      {step === 1 && (
        <div>
          <Label>Institusi</Label>
          <select
            name="institutionId"
            value={institutionId}
            onChange={(e) => setInstitutionId(e.target.value)}
            className="h-10 w-full rounded-xl border border-line px-3 text-sm"
          >
            {institutions.map((i) => (
              <option key={i.id} value={i.id}>{i.name}</option>
            ))}
          </select>
        </div>
      )}
      {step === 2 && (
        <div>
          <h2 className="font-semibold text-navy">Bidang minat</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {interests.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSelected((s) => (s.includes(item) ? s.filter((x) => x !== item) : [...s, item]))}
                className={`rounded-full px-3 py-1 text-sm ${selected.includes(item) ? "bg-navy text-white" : "bg-slate-100"}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="mt-6 flex justify-between">
        <Button type="button" variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          Kembali
        </Button>
        {step < 2 ? (
          <Button type="button" onClick={() => setStep((s) => s + 1)}>Lanjut</Button>
        ) : (
          <Button type="submit">Buat workspace pertama</Button>
        )}
      </div>
    </form>
  );
}
