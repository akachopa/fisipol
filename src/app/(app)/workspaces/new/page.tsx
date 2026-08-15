import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { NewWorkspaceForm } from "@/features/workspace/new-form";

export default async function NewWorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ issueId?: string; type?: string }>;
}) {
  await requireUser();
  const params = await searchParams;
  const issues = await prisma.issue.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } });
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold text-navy">Buat workspace</h1>
      <p className="mt-2 text-sm text-muted">
        Pilih templat. Anda tidak perlu menguasai seluruh metodologi terlebih dahulu — sistem akan menuntun tahap demi tahap.
      </p>
      <NewWorkspaceForm issues={issues} defaultIssueId={params.issueId} defaultType={params.type} />
    </div>
  );
}
