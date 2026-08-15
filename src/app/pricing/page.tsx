import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { prisma } from "@/lib/prisma";
import { parseJson } from "@/lib/utils";

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { order: "asc" } }).catch(() => []);
  const fallback = [
    { name: "Individual", priceLabel: "Rp99.000 / bulan", features: ["5 workspace", "10GB penyimpanan", "AI partner berpikir"], highlighted: false },
    { name: "Prodi / Department", priceLabel: "Rp999.000 / bulan", features: ["Workspace tak terbatas", "100GB", "Kelas & kolaborasi"], highlighted: true },
    { name: "Fakultas / Universitas", priceLabel: "Hubungi kami", features: ["SSO", "Penyimpanan tak terbatas", "Pelatihan"], highlighted: false },
  ];
  const data = plans.length
    ? plans.map((p) => ({ ...p, features: parseJson<string[]>(p.features, []) }))
    : fallback;

  return (
    <div className="min-h-screen bg-paper">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <Link href="/"><Logo /></Link>
        <Link href="/login" className={cn(buttonVariants())}>Masuk</Link>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="text-3xl font-semibold text-navy">Paket & layanan</h1>
        <p className="mt-2 text-muted">Harga dapat dikonfigurasi. Gateway pembayaran belum diaktifkan pada fase ini.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {data.map((plan) => (
            <div key={plan.name} className={`card p-6 ${plan.highlighted ? "ring-2 ring-accent" : ""}`}>
              <p className="text-sm text-accent">{plan.highlighted ? "Paling dipilih" : "Paket"}</p>
              <h2 className="mt-2 text-xl font-semibold text-navy">{plan.name}</h2>
              <p className="mt-2 text-2xl font-semibold">{plan.priceLabel}</p>
              <ul className="mt-4 space-y-2 text-sm text-muted">
                {(plan.features as string[]).map((f) => (
                  <li key={f}>• {f}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
