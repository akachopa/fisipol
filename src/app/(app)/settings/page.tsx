import { signOut } from "@/auth";
import { requireUser } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { ROLE_LABEL } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function SettingsPage() {
  const user = await requireUser();
  const full = await prisma.user.findUnique({
    where: { id: user.id },
    include: { institution: true, department: true },
  });

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold text-navy">Pengaturan</h1>
      <Card>
        <p className="text-sm text-muted">Nama</p>
        <p className="font-medium">{full?.name}</p>
        <p className="mt-3 text-sm text-muted">Email</p>
        <p className="font-medium">{full?.email}</p>
        <p className="mt-3 text-sm text-muted">Peran</p>
        <p className="font-medium">{full ? ROLE_LABEL[full.role] : ""}</p>
        <p className="mt-3 text-sm text-muted">Institusi</p>
        <p className="font-medium">{full?.institution?.name ?? "—"}</p>
      </Card>
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/" });
        }}
      >
        <Button type="submit" variant="outline">Keluar</Button>
      </form>
    </div>
  );
}
