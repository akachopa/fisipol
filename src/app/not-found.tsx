import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-4 text-center">
      <h1 className="text-2xl font-semibold text-navy">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-muted">Mungkin tautannya berubah, atau Anda belum memiliki akses.</p>
      <Link href="/" className="mt-4 text-sm text-accent">Kembali ke beranda</Link>
    </div>
  );
}
