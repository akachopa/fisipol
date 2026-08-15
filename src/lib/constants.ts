import type { ResearchStage, Role, WorkspaceType } from "@prisma/client";

export const APP_NAME = "FISIPOL Research & Policy Lab";
export const APP_TAGLINE = "Ruang Berpikir Digital untuk Riset, Analisis, dan Kebijakan";

export const RESEARCH_STAGES: {
  key: ResearchStage;
  label: string;
  short: string;
  prompt: string;
  example: string;
}[] = [
  {
    key: "TOPIC",
    label: "Topik & Rumusan Masalah",
    short: "Topik",
    prompt: "Fenomena apa yang ingin Anda pahami, dan mengapa itu menjadi masalah?",
    example: "Rendahnya partisipasi politik Generasi Z di Kota Bengkulu pada pemilu lokal.",
  },
  {
    key: "RESEARCH_QUESTION",
    label: "Research Question",
    short: "Pertanyaan",
    prompt: "Apa pertanyaan utama yang ingin dijawab penelitian ini?",
    example: "Faktor apa yang memengaruhi partisipasi politik Generasi Z di Kota Bengkulu?",
  },
  {
    key: "OBJECTIVES",
    label: "Tujuan Penelitian",
    short: "Tujuan",
    prompt: "Apa yang ingin dicapai setelah pertanyaan itu dijawab?",
    example: "Mengidentifikasi faktor sosial, digital, dan kelembagaan yang memengaruhi partisipasi.",
  },
  {
    key: "LITERATURE",
    label: "Literature",
    short: "Literatur",
    prompt: "Kajian apa yang sudah ada, dan di mana celah pengetahuannya?",
    example: "Kajian partisipasi pemilih muda di Indonesia masih jarang menempatkan konteks kota menengah.",
  },
  {
    key: "FRAMEWORK",
    label: "Conceptual Framework",
    short: "Kerangka",
    prompt: "Bagaimana Anda menjelaskan hubungan antar konsep?",
    example: "Political efficacy, literasi digital, dan jaringan sosial memengaruhi niat berpartisipasi.",
  },
  {
    key: "VARIABLES",
    label: "Variabel / Konsep",
    short: "Variabel",
    prompt: "Konsep atau variabel apa yang akan diukur atau ditafsirkan?",
    example: "Partisipasi politik (DV); literasi politik, media sosial, kepercayaan institusi (IV).",
  },
  {
    key: "METHODOLOGY",
    label: "Methodology",
    short: "Metode",
    prompt: "Pendekatan apa yang paling sesuai untuk menjawab pertanyaan Anda?",
    example: "Metode campuran: survei kuantitatif + wawancara mendalam.",
  },
  {
    key: "SAMPLING",
    label: "Sampling",
    short: "Sampel",
    prompt: "Siapa yang akan menjadi sumber data, dan bagaimana mereka dipilih?",
    example: "Pemuda 17–26 tahun di Kota Bengkulu, sampling bertingkat per kecamatan.",
  },
  {
    key: "INSTRUMENT",
    label: "Instrument",
    short: "Instrumen",
    prompt: "Dengan alat apa data akan dikumpulkan?",
    example: "Kuesioner Likert 5 poin + panduan wawancara semi-terstruktur.",
  },
  {
    key: "DATA_COLLECTION",
    label: "Data Collection",
    short: "Pengumpulan",
    prompt: "Bagaimana proses pengumpulan data dijalankan dan dicatat?",
    example: "Survei daring 3 minggu, dilanjutkan 12 wawancara tatap muka.",
  },
  {
    key: "DATA_ANALYSIS",
    label: "Data Analysis",
    short: "Analisis",
    prompt: "Bagaimana data akan diolah menjadi temuan?",
    example: "Statistik deskriptif + regresi; coding tematik untuk wawancara.",
  },
  {
    key: "FINDINGS",
    label: "Findings",
    short: "Temuan",
    prompt: "Apa yang ditemukan, dan evidence mana yang mendukungnya?",
    example: "Kepercayaan pada institusi lokal berkorelasi positif dengan niat memilih.",
  },
  {
    key: "DISCUSSION",
    label: "Discussion",
    short: "Pembahasan",
    prompt: "Bagaimana temuan ini berbicara dengan teori dan konteks lokal?",
    example: "Temuan memperkuat political efficacy, tetapi menantang asumsi apatisme Gen Z.",
  },
  {
    key: "CONCLUSION",
    label: "Conclusion",
    short: "Kesimpulan",
    prompt: "Jawaban ringkas atas research question, dengan batasannya.",
    example: "Partisipasi Gen Z di Bengkulu lebih dipengaruhi kepercayaan institusi ketimbang usia semata.",
  },
  {
    key: "RECOMMENDATION",
    label: "Recommendation",
    short: "Rekomendasi",
    prompt: "Tindakan apa yang masuk akal berdasarkan evidence, bukan asumsi?",
    example: "KPUD dan kampus merancang pendidikan pemilih berbasis komunitas, bukan hanya media sosial.",
  },
  {
    key: "PUBLICATION",
    label: "Publication",
    short: "Publikasi",
    prompt: "Dalam bentuk apa pengetahuan ini akan dibagikan?",
    example: "Artikel jurnal + policy brief untuk KPU Provinsi Bengkulu.",
  },
];

export const ISSUE_CATEGORIES = [
  { slug: "sosial", name: "Sosial", color: "#0f766e" },
  { slug: "politik", name: "Politik", color: "#1d4ed8" },
  { slug: "kebijakan-publik", name: "Kebijakan Publik", color: "#7c3aed" },
  { slug: "pemerintahan", name: "Pemerintahan", color: "#0369a1" },
  { slug: "komunikasi", name: "Komunikasi", color: "#c2410c" },
  { slug: "hubungan-internasional", name: "Hubungan Internasional", color: "#be123c" },
  { slug: "administrasi-publik", name: "Administrasi Publik", color: "#4338ca" },
  { slug: "sosiologi", name: "Sosiologi", color: "#0f766e" },
  { slug: "pembangunan", name: "Pembangunan", color: "#15803d" },
  { slug: "ekonomi-politik", name: "Ekonomi Politik", color: "#b45309" },
  { slug: "lingkungan", name: "Lingkungan", color: "#047857" },
  { slug: "konflik-sosial", name: "Konflik Sosial", color: "#b91c1c" },
] as const;

export const WORKSPACE_TYPE_LABEL: Record<WorkspaceType, string> = {
  RESEARCH: "Penelitian",
  POLICY: "Analisis Kebijakan",
  SURVEY: "Survei",
  CASE: "Studi Kasus",
  CLASSROOM: "Kelas",
};

export const ROLE_LABEL: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  INSTITUTION_ADMIN: "Admin Institusi",
  LECTURER: "Dosen",
  STUDENT: "Mahasiswa",
  RESEARCHER: "Peneliti",
  PRACTITIONER: "Praktisi / Pemerintah",
};

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Beranda", icon: "LayoutDashboard" },
  { href: "/workspaces", label: "Workspace", icon: "Briefcase" },
  { href: "/issues", label: "Eksplor Isu", icon: "Compass" },
  { href: "/research", label: "Penelitian", icon: "BookOpen" },
  { href: "/surveys", label: "Survey & Data", icon: "ClipboardList" },
  { href: "/analysis", label: "Analisis", icon: "GitBranch" },
  { href: "/policy", label: "Policy Studio", icon: "Landmark" },
  { href: "/classroom", label: "Kelas & Kasus", icon: "GraduationCap" },
  { href: "/documents", label: "Dokumen & Referensi", icon: "Files" },
  { href: "/publications", label: "Publikasi", icon: "Library" },
  { href: "/settings", label: "Pengaturan", icon: "Settings" },
] as const;

export const MOBILE_NAV = [
  { href: "/dashboard", label: "Home", icon: "Home" },
  { href: "/workspaces", label: "Workspace", icon: "Briefcase" },
  { href: "/workspaces/new", label: "Create", icon: "PlusCircle" },
  { href: "/notifications", label: "Notifikasi", icon: "Bell" },
  { href: "/settings", label: "Profil", icon: "User" },
] as const;

export const EVIDENCE_TYPES = [
  { value: "JOURNAL", label: "Jurnal" },
  { value: "DOCUMENT", label: "Dokumen" },
  { value: "REPORT", label: "Laporan" },
  { value: "NEWS", label: "Berita" },
  { value: "REGULATION", label: "Regulasi" },
  { value: "STATISTICS", label: "Statistik" },
  { value: "SURVEY", label: "Hasil Survei" },
  { value: "INTERVIEW", label: "Wawancara" },
  { value: "OBSERVATION", label: "Observasi" },
  { value: "IMAGE", label: "Gambar" },
  { value: "URL", label: "URL" },
  { value: "NOTE", label: "Catatan" },
] as const;

export const QUESTION_TYPES = [
  { value: "SHORT_ANSWER", label: "Jawaban singkat" },
  { value: "PARAGRAPH", label: "Paragraf" },
  { value: "MULTIPLE_CHOICE", label: "Pilihan ganda" },
  { value: "CHECKBOX", label: "Kotak centang" },
  { value: "DROPDOWN", label: "Dropdown" },
  { value: "SCALE", label: "Skala" },
  { value: "LIKERT", label: "Likert" },
  { value: "YES_NO", label: "Ya / Tidak" },
  { value: "DATE", label: "Tanggal" },
  { value: "NUMBER", label: "Angka" },
  { value: "LOCATION", label: "Lokasi" },
  { value: "MATRIX", label: "Matriks" },
] as const;

export const OUTPUT_TYPES = [
  { value: "RESEARCH_REPORT", label: "Research Report" },
  { value: "POLICY_BRIEF", label: "Policy Brief" },
  { value: "EXECUTIVE_SUMMARY", label: "Executive Summary" },
  { value: "ACADEMIC_ARTICLE", label: "Academic Article Draft" },
  { value: "POPULAR_ARTICLE", label: "Artikel Populer" },
  { value: "CASE_STUDY", label: "Studi Kasus" },
  { value: "PRESENTATION", label: "Outline Presentasi" },
  { value: "INFOGRAPHIC", label: "Konten Infografis" },
  { value: "RESEARCH_SUMMARY", label: "Ringkasan Riset" },
  { value: "DATASET", label: "Dokumentasi Dataset" },
] as const;

export const AI_DISCLAIMER =
  "AI membantu analisis, namun validasi akademik tetap menjadi tanggung jawab peneliti.";
