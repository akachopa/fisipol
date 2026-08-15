# FISIPOL Research & Policy Lab

Ruang berpikir digital untuk riset, analisis kebijakan, dan pembelajaran ilmu sosial-politik.

> Mengubah fenomena sosial menjadi pengetahuan yang dapat dipahami, diuji, dan digunakan.

AI berfungsi sebagai **thinking partner**, bukan pengganti peneliti.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS + komponen internal bergaya shadcn
- Prisma + SQLite (siap dialihkan ke PostgreSQL)
- Auth.js (credentials + JWT)
- Recharts, abstraksi AI (OpenAI / Gemini / Anthropic / mock)

## Menjalankan

```bash
cp .env.example .env
npm install
npm run setup
npm run dev
```

Aplikasi tersedia di `http://localhost:3000`.

Folder proyek juga diekspos di `/var/www/webservers_fisipollab`.

## Akun demo

Password diambil dari `DEMO_PASSWORD` (default: `FisipolDemo2026!`).

| Email | Peran |
|---|---|
| admin@fisipollab.id | Admin institusi |
| lecturer@fisipollab.id | Dosen (Dr. Andi Prasetyo) |
| student@fisipollab.id | Mahasiswa |
| researcher@fisipollab.id | Peneliti |
| practitioner@fisipollab.id | Praktisi |

## Alur demo dosen

1. Masuk sebagai `lecturer@fisipollab.id`
2. Buka workspace riset Generasi Z
3. Minta AI menyusun / menantang research question
4. Tambah evidence
5. Buka tab Survei, publish, isi demo responses
6. Lihat analitik kuantitatif
7. Catat temuan kualitatif
8. Buka Policy Studio (workspace UMKM) untuk stakeholder
9. Generate Policy Brief dari tab Output

## AI

Tanpa `AI_API_KEY`, sistem memakai fallback lokal yang tetap menuntun secara terstruktur.

```
AI_PROVIDER=openai|gemini|anthropic|custom|mock
AI_API_KEY=
AI_MODEL=
```

## PostgreSQL

Ubah `provider` di `prisma/schema.prisma` menjadi `postgresql` dan set `DATABASE_URL`.
