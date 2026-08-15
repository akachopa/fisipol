import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  Landmark,
  Lock,
  Scale,
  Sparkles,
  Users,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const principles = [
  { title: "Berbasis Bukti", desc: "Setiap kesimpulan diikat ke data, dokumen, wawancara, atau survei." },
  { title: "AI sebagai Partner", desc: "AI menantang dan menuntun berpikir, bukan menggantikan peneliti." },
  { title: "Kontekstual", desc: "Memahami aktor, lokasi, dan dinamika lokal — bukan template generik." },
  { title: "Terintegrasi", desc: "Riset, data, analisis, dan kebijakan dalam satu ruang kerja." },
  { title: "Berdampak", desc: "Pengetahuan yang bisa dipakai: brief, laporan, kelas, dan rekomendasi." },
];

const steps = [
  "Mulai dari isu",
  "Memahami masalah",
  "Kumpulkan evidence",
  "Analisis",
  "Bangun argumentasi",
  "Hasil & output",
];

const features = [
  { title: "Research Workspace", desc: "16 tahap riset dengan stepper, histori, dan kolaborasi tim." },
  { title: "AI Research Assistant", desc: "Guided questions, challenge thinking, accept/reject setiap saran." },
  { title: "Survey & Interview", desc: "Builder kuesioner, tautan publik, analitik, dan ekspor data." },
  { title: "Analisis Kualitatif", desc: "Coding transkrip, tema, kutipan, dan temuan berbasis evidence." },
  { title: "Policy Analysis Studio", desc: "Problem tree, stakeholder matrix, alternatif, dan evaluasi." },
  { title: "Kelas & Studi Kasus", desc: "Simulasi peran, tugas, umpan balik, dan generator kasus." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm text-slate-600 md:flex">
          <a href="#fitur">Fitur</a>
          <a href="#alur">Cara Kerja</a>
          <a href="#harga">Harga</a>
          <Link href="/login">Masuk</Link>
        </nav>
        <Link href="/register" className={cn(buttonVariants(), "h-10")}>
          Mulai Riset
        </Link>
      </header>

      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#10233f_0%,#1b3358_55%,#2b1d4e_100%)] text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-violet-200">
              FISIPOL Research & Policy Lab
            </p>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
              Dari Fenomena Sosial Menjadi Pengetahuan yang Berdampak
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-200">
              Platform AI untuk riset, analisis kebijakan, dan pembelajaran ilmu sosial-politik.
              Bukan chatbot. Bukan generator tugas. Ini ruang berpikir yang menuntun Anda dari isu menuju evidence.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className={cn(buttonVariants({ variant: "accent", size: "lg" }))}>
                Mulai Riset <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "border-white/20 bg-white/10 text-white hover:bg-white/20")}>
                Lihat Demo
              </Link>
            </div>
          </div>
          <div className="card bg-white/95 p-5 text-ink">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">Alur inti</p>
            <div className="mt-4 space-y-3">
              {["Fenomena / Isu", "Memahami Masalah", "Evidence", "Analisis", "Argumentasi", "Rekomendasi & Output"].map((item, i) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-xs text-white">{i + 1}</div>
                  <p className="text-sm font-medium">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-semibold text-navy">Mengapa aplikasi ini harus ada?</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-5">
          {principles.map((item) => (
            <div key={item.title} className="card p-4">
              <CheckCircle2 className="h-5 w-5 text-accent" />
              <p className="mt-3 font-semibold text-navy">{item.title}</p>
              <p className="mt-1 text-sm text-muted">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="alur" className="bg-paper py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-semibold text-navy">Cara kerja umum</h2>
          <div className="mt-8 grid gap-3 md:grid-cols-6">
            {steps.map((step, i) => (
              <div key={step} className="card p-4 text-center">
                <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
                  {i + 1}
                </div>
                <p className="mt-3 text-sm font-medium text-navy">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="fitur" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-semibold text-navy">Fitur utama</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="card p-5">
              <Sparkles className="h-5 w-5 text-accent" />
              <p className="mt-3 font-semibold text-navy">{f.title}</p>
              <p className="mt-1 text-sm text-muted">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-navy py-16 text-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 md:grid-cols-4">
          {[
            { icon: GraduationCap, title: "Untuk Dosen", desc: "Kelas, studi kasus, publikasi, dan pendampingan riset mahasiswa." },
            { icon: BookOpen, title: "Untuk Mahasiswa", desc: "Workspace skripsi yang menuntun, bukan menggantikan, proses berpikir." },
            { icon: Compass, title: "Untuk Peneliti", desc: "Evidence library, coding, dan akumulasi pengetahuan institusi." },
            { icon: Landmark, title: "Untuk Pemerintah", desc: "Policy brief, stakeholder analysis, dan evaluasi program." },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <item.icon className="h-5 w-5 text-violet-200" />
              <p className="mt-3 font-semibold">{item.title}</p>
              <p className="mt-1 text-sm text-slate-300">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-6">
            <Lock className="h-5 w-5 text-navy" />
            <h3 className="mt-3 text-xl font-semibold text-navy">Keamanan & privasi</h3>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li>Data terenkripsi di transit, isolasi antar institusi</li>
              <li>Kontrol akses berbasis peran</li>
              <li>Kepemilikan data ada pada institusi</li>
              <li>Jejak audit dan kepatuhan etika riset</li>
            </ul>
          </div>
          <div id="harga" className="card p-6">
            <Scale className="h-5 w-5 text-navy" />
            <h3 className="mt-3 text-xl font-semibold text-navy">Paket & layanan</h3>
            <div className="mt-4 space-y-3 text-sm">
              <p><strong>Individual</strong> — Rp99.000/bulan · 5 workspace · 10GB</p>
              <p><strong>Prodi / Department</strong> — Rp999.000/bulan · workspace tak terbatas · 100GB</p>
              <p><strong>Fakultas / Universitas</strong> — Hubungi kami · SSO · pelatihan</p>
            </div>
            <Link href="/pricing" className="mt-4 inline-flex text-sm font-medium text-accent">
              Lihat detail harga
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-paper py-16">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <Users className="mx-auto h-8 w-8 text-accent" />
          <h2 className="mt-4 text-3xl font-semibold text-navy">Siap meneliti dengan lebih jernih?</h2>
          <p className="mt-3 text-muted">
            Masuk sebagai dosen demo dan jalankan alur dari isu hingga policy brief.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login" className={cn(buttonVariants({ size: "lg" }))}>
              Masuk ke Lab
            </Link>
            <Link href="/register" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
              Buat akun
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-line py-8 text-center text-sm text-muted">
        <p>www.fisipollab.id · info@fisipollab.id · +62 812-3456-7890</p>
        <p className="mt-1">Mengubah fenomena sosial menjadi pengetahuan yang dapat dipahami, diuji, dan digunakan.</p>
      </footer>
    </div>
  );
}
