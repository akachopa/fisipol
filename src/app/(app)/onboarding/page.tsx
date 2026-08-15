import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { OnboardingForm } from "@/features/auth/onboarding-form";

export default async function OnboardingPage() {
  const user = await requireUser();
  const institutions = await prisma.institution.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold text-navy">Selamat datang di Lab</h1>
      <p className="mt-2 text-sm text-muted">
        Kami akan menyesuaikan ruang kerja dengan peran dan minat Anda. AI tidak akan mengerjakan penelitian Anda.
      </p>
      <OnboardingForm
        institutions={institutions}
        defaultInstitutionId={user.institutionId}
        defaultRole={user.role}
      />
    </div>
  );
}
