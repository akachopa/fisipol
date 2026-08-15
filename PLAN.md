# FISIPOL Research & Policy Lab — Architecture Plan

## 1. Requirement Audit

Produk adalah **ruang berpikir digital** untuk riset, analisis kebijakan, dan pembelajaran ilmu sosial-politik. Bukan chatbot, bukan generator tugas.

### Prinsip yang mengikat implementasi

| Prinsip | Implikasi teknis |
|---|---|
| Berbasis bukti | Setiap claim/finding/rekomendasi dapat di-link ke Evidence |
| Kontekstual | Issue, workspace, dan AI prompt membawa lokasi, aktor, periode |
| AI sebagai partner | Guided questions, accept/reject/regenerate, disclaimer akademik |
| Pengetahuan terakumulasi | Knowledge repository + reuse antar riset dalam satu institusi |
| Multi-tenant | Isolasi data per `institutionId` di query layer, bukan hanya UI |
| RBAC | Permission dicek di server action / API, bukan hanya hide menu |

### Acceptance flow (harus end-to-end)

Login dosen → workspace riset → isu → AI research question → evidence → survey + demo responses → analisis → finding → policy studio → stakeholder → rekomendasi → policy brief.

### Trade-off yang dipilih

- Workflow terstruktur > fitur dekoratif
- SQLite default (Prisma) agar demo langsung jalan; schema tetap PostgreSQL-ready
- AI provider abstraction + fallback lokal jika `AI_API_KEY` kosong
- Upload file ke disk lokal (`uploads/`) dengan interface S3-compatible

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Next.js App Router (React Server Components + Actions)     │
│  Marketing | Auth | App Shell | Public Survey               │
└───────────────┬─────────────────────────────┬───────────────┘
                │                             │
        Server Actions / Route Handlers       │
                │                             │
        ┌───────▼────────┐            ┌───────▼────────┐
        │ Domain Services│            │ AI Service     │
        │ research,      │───────────▶│ OpenAI/Gemini/ │
        │ survey, policy,│            │ Anthropic/Mock │
        │ classroom, ... │            └────────────────┘
        └───────┬────────┘
                │ Prisma + tenant scope
        ┌───────▼────────┐
        │ SQLite / PG    │
        └────────────────┘
```

### Stack

- Next.js 15 (App Router, TypeScript strict)
- Tailwind CSS + shadcn/ui + Lucide
- Prisma ORM (SQLite default, PostgreSQL via `DATABASE_URL`)
- Auth.js (NextAuth v5) Credentials
- Zod + React Hook Form
- Recharts, React Flow, TipTap
- TanStack Table

### Layering

```
src/
  app/                 # routes only
  components/          # shared UI + layout
  features/            # domain modules (actions, views, schemas)
  services/            # ai, storage, export, notification
  lib/                 # db, auth, rbac, tenant, utils
  hooks/
  types/
```

Semua mutasi lewat **server actions** dengan:

1. `auth()` session
2. Zod parse
3. `requirePermission()`
4. `withTenant(institutionId)`
5. activity log

---

## 3. Database Schema (ringkas)

Lihat `prisma/schema.prisma` untuk definisi penuh.

### Tenant & identity

`Institution` → `Faculty` → `Department` → `User`  
`User.role`: SUPER_ADMIN | INSTITUTION_ADMIN | LECTURER | STUDENT | RESEARCHER | PRACTITIONER  
`User.institutionId` wajib kecuali SUPER_ADMIN.

### Research core

- `Workspace` (type: RESEARCH | POLICY | SURVEY | CASE | CLASSROOM)
- `WorkspaceMember`, `WorkspaceVersion`, `Activity`
- `Issue` + `IssueCategory`
- `ResearchProject` + `ResearchSection` (16 tahap)
- `Evidence` + `EvidenceLink` (polymorphic ke claim/finding/section)
- `Document`, `Citation`

### Data collection

- `Survey`, `SurveySection`, `SurveyQuestion`, `SurveyResponse`, `SurveyAnswer`
- `Interview`, `Transcript`, `QualCode`, `Theme`, `Finding`, `Quote`

### Policy & argument

- `PolicyAnalysis`, `ProblemNode`, `Stakeholder`, `PolicyAlternative`, `PolicyEvaluation`
- `ArgumentTree`, `Claim`, `CounterArgument`

### Classroom

- `Classroom`, `ClassMember`, `CaseStudy`, `RolePlay`, `Assignment`, `Submission`

### Knowledge & AI

- `Publication`, `KnowledgeItem`
- `AIConversation`, `AIMessage`, `AIAction`
- `Notification`, `OnboardingState`

Semua tabel utama: `id` UUID, `createdAt`, `updatedAt`, `createdById`, dan `institutionId` jika data institusi.

---

## 4. Route Map

### Publik

| Path | Fungsi |
|---|---|
| `/` | Landing |
| `/pricing` | Paket |
| `/login` `/register` | Auth |
| `/s/[slug]` | Isi survey publik |

### App (protected)

| Path | Fungsi |
|---|---|
| `/onboarding` | Wizard peran + workspace pertama |
| `/dashboard` | Beranda |
| `/workspaces` `/workspaces/new` `/workspaces/[id]` | Workspace hub |
| `/workspaces/[id]/research/[stage]` | 16 tahap riset |
| `/workspaces/[id]/evidence` | Evidence library |
| `/workspaces/[id]/surveys` `/surveys/[id]` `/surveys/[id]/analytics` | Survey |
| `/workspaces/[id]/interviews` | Interview / FGD |
| `/workspaces/[id]/qualitative` | Coding kualitatif |
| `/workspaces/[id]/quantitative` | Statistik dasar |
| `/workspaces/[id]/policy` | Policy studio |
| `/workspaces/[id]/arguments` | Argument builder |
| `/workspaces/[id]/outputs` | Generator output |
| `/issues` `/issues/[id]` | Eksplor isu |
| `/research` | Daftar penelitian |
| `/surveys` | Daftar survey |
| `/analysis` | Hub analisis |
| `/policy` | Hub policy |
| `/classroom` `/classroom/[id]` | Kelas & kasus |
| `/documents` | Dokumen & referensi |
| `/publications` | Publikasi / knowledge repo |
| `/search` | Global search |
| `/notifications` | Notification center |
| `/settings` | Profil, institusi, keamanan |

### API

`/api/auth/[...nextauth]` · `/api/ai` · `/api/search` · `/api/upload` · `/api/export/[type]` · `/api/surveys/[id]/respond`

---

## 5. Component Hierarchy

```
AppShell
├── DesktopSidebar
├── Topbar (global search, notifications, profile)
├── MobileBottomNav
└── Page
    ├── PageHeader
    ├── StatCards
    └── Feature views

WorkspaceShell
├── StageStepper (kiri)
├── EditorCanvas (tengah, TipTap / form)
└── AIAssistantPanel (kanan)

SurveyBuilder
├── QuestionPalette
├── Canvas
└── Preview

QualitativeCoder
├── TranscriptPane
├── CodeSidebar
└── ThemeDashboard

PolicyStudio
├── ProblemTree (React Flow)
├── StakeholderMatrix
└── AlternativeTable
```

---

## 6. AI Architecture

```
AIProvider
├── OpenAI
├── Gemini
├── Anthropic
└── LocalFallback (guided, deterministic, no network)
```

Env: `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`

Service: `generate` · `analyze` · `chat` · `summarize` · `extract`

Setiap response AI:

- label **AI Generated Suggestion**
- aksi Review / Edit / Accept / Reject / Regenerate
- disclaimer akademik
- context workspace (issue, sections, evidence titles) + RAG sederhana (keyword overlap evidence)

---

## 7. Implementation Sequence

1. Foundation: Next.js, Prisma, Auth, RBAC, layout, landing, dashboard
2. Issue explorer + Research workspace + Evidence + AI panel
3. Survey builder + responses + analytics + export
4. Interview + qualitative coding + quantitative
5. Policy studio + argument builder
6. Classroom + case + role play + assignment
7. Output generator + knowledge repo + seed + polish

---

## 8. Security

- Password hashing (bcryptjs)
- Protected middleware + server-side permission
- Zod di setiap action
- File type allowlist
- Tenant filter wajib di query institusi
- Activity / audit log
- Demo password dari `DEMO_PASSWORD` (bukan hardcoded production)

---

## 9. Sample Data

Institusi: FISIPOL Universitas Bengkulu  
Akun: `admin@fisipollab.id`, `lecturer@fisipollab.id`, `student@fisipollab.id`  
Isu: Partisipasi Politik Generasi Z di Bengkulu  
Riset, policy UMKM, survey pelayanan publik, kasus konflik tambang.

---

## 10. Keputusan implementasi

Aplikasi di-build di `/workspace` dan diekspos sebagai `/var/www/webservers_fisipollab` (symlink).  
Setelah dokumen ini, implementasi langsung dilanjutkan — plan bukan deliverable akhir.
