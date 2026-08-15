import {
  EvidenceType,
  MemberRole,
  PrismaClient,
  QuestionType,
  Reliability,
  Role,
  SurveyStatus,
  WorkspaceType,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { RESEARCH_STAGES, ISSUE_CATEGORIES } from "../src/lib/constants";

const prisma = new PrismaClient();

const IDS = {
  inst: "11111111-1111-1111-1111-111111111111",
  faculty: "22222222-2222-2222-2222-222222222222",
  deptPol: "33333333-3333-3333-3333-333333333333",
  deptAdm: "44444444-4444-4444-4444-444444444444",
  admin: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
  lecturer: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
  student: "cccccccc-cccc-cccc-cccc-cccccccccccc",
  researcher: "dddddddd-dddd-dddd-dddd-dddddddddddd",
  practitioner: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
  issueGenZ: "10101010-1010-1010-1010-101010101010",
  wsResearch: "20202020-2020-2020-2020-202020202020",
  wsPolicy: "30303030-3030-3030-3030-303030303030",
  wsSurvey: "40404040-4040-4040-4040-404040404040",
  wsClass: "50505050-5050-5050-5050-505050505050",
  survey: "60606060-6060-6060-6060-606060606060",
  class: "70707070-7070-7070-7070-707070707070",
};

async function main() {
  const password = process.env.DEMO_PASSWORD || "FisipolDemo2026!";
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.pricingPlan.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.aIAction.deleteMany();
  await prisma.aIMessage.deleteMany();
  await prisma.aIConversation.deleteMany();
  await prisma.knowledgeItem.deleteMany();
  await prisma.publication.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.rolePlay.deleteMany();
  await prisma.caseStudy.deleteMany();
  await prisma.classMember.deleteMany();
  await prisma.classroom.deleteMany();
  await prisma.counterArgument.deleteMany();
  await prisma.claim.deleteMany();
  await prisma.argumentTree.deleteMany();
  await prisma.policyEvaluation.deleteMany();
  await prisma.policyAlternative.deleteMany();
  await prisma.stakeholder.deleteMany();
  await prisma.problemNode.deleteMany();
  await prisma.policyAnalysis.deleteMany();
  await prisma.quote.deleteMany();
  await prisma.finding.deleteMany();
  await prisma.qualCode.deleteMany();
  await prisma.theme.deleteMany();
  await prisma.interview.deleteMany();
  await prisma.surveyAnswer.deleteMany();
  await prisma.surveyResponse.deleteMany();
  await prisma.surveyQuestion.deleteMany();
  await prisma.surveySection.deleteMany();
  await prisma.survey.deleteMany();
  await prisma.evidenceLink.deleteMany();
  await prisma.evidence.deleteMany();
  await prisma.document.deleteMany();
  await prisma.variable.deleteMany();
  await prisma.researchObjective.deleteMany();
  await prisma.researchQuestion.deleteMany();
  await prisma.researchSection.deleteMany();
  await prisma.researchProject.deleteMany();
  await prisma.workspaceVersion.deleteMany();
  await prisma.workspaceMember.deleteMany();
  await prisma.workspace.deleteMany();
  await prisma.issue.deleteMany();
  await prisma.issueCategory.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
  await prisma.faculty.deleteMany();
  await prisma.institution.deleteMany();

  const institution = await prisma.institution.create({
    data: {
      id: IDS.inst,
      name: "FISIPOL Universitas Bengkulu",
      slug: "fisipol-unib",
      city: "Bengkulu",
      province: "Bengkulu",
      plan: "faculty",
    },
  });

  const faculty = await prisma.faculty.create({
    data: { id: IDS.faculty, institutionId: institution.id, name: "Fakultas Ilmu Sosial dan Ilmu Politik" },
  });

  const [deptPol] = await Promise.all([
    prisma.department.create({
      data: { id: IDS.deptPol, institutionId: institution.id, facultyId: faculty.id, name: "Ilmu Politik" },
    }),
    prisma.department.create({
      data: { id: IDS.deptAdm, institutionId: institution.id, facultyId: faculty.id, name: "Administrasi Publik" },
    }),
  ]);

  const users = await Promise.all([
    prisma.user.create({
      data: {
        id: IDS.admin,
        email: "admin@fisipollab.id",
        passwordHash,
        name: "Admin FISIPOL Lab",
        role: Role.INSTITUTION_ADMIN,
        institutionId: institution.id,
        facultyId: faculty.id,
        onboardingCompleted: true,
      },
    }),
    prisma.user.create({
      data: {
        id: IDS.lecturer,
        email: "lecturer@fisipollab.id",
        passwordHash,
        name: "Dr. Andi Prasetyo",
        role: Role.LECTURER,
        institutionId: institution.id,
        facultyId: faculty.id,
        departmentId: deptPol.id,
        bio: "Dosen Ilmu Politik, minat pada partisipasi dan kebijakan lokal.",
        onboardingCompleted: true,
      },
    }),
    prisma.user.create({
      data: {
        id: IDS.student,
        email: "student@fisipollab.id",
        passwordHash,
        name: "Siti Nurhaliza",
        role: Role.STUDENT,
        institutionId: institution.id,
        facultyId: faculty.id,
        departmentId: deptPol.id,
        onboardingCompleted: true,
      },
    }),
    prisma.user.create({
      data: {
        id: IDS.researcher,
        email: "researcher@fisipollab.id",
        passwordHash,
        name: "Raka Mahendra, M.Si.",
        role: Role.RESEARCHER,
        institutionId: institution.id,
        onboardingCompleted: true,
      },
    }),
    prisma.user.create({
      data: {
        id: IDS.practitioner,
        email: "practitioner@fisipollab.id",
        passwordHash,
        name: "Dewi Lestari, S.Sos.",
        role: Role.PRACTITIONER,
        institutionId: institution.id,
        onboardingCompleted: true,
      },
    }),
  ]);

  const extraStudents = [];
  for (let i = 1; i <= 16; i += 1) {
    extraStudents.push(
      await prisma.user.create({
        data: {
          email: `mhs${i}@fisipollab.id`,
          passwordHash,
          name: `Mahasiswa ${i}`,
          role: Role.STUDENT,
          institutionId: institution.id,
          onboardingCompleted: true,
        },
      }),
    );
  }

  const categories = await Promise.all(
    ISSUE_CATEGORIES.map((c) =>
      prisma.issueCategory.create({ data: { slug: c.slug, name: c.name, color: c.color } }),
    ),
  );
  const cat = (slug: string) => categories.find((c) => c.slug === slug)!;

  const issuesData = [
    {
      id: IDS.issueGenZ,
      categoryId: cat("politik").id,
      title: "Partisipasi Politik Generasi Z di Bengkulu",
      slug: "partisipasi-politik-generasi-z-bengkulu",
      description: "Menurunnya kehadiran pemilih muda dan lemahnya keterlibatan di saluran formal maupun digital.",
      location: "Kota Bengkulu",
      period: "2023–2026",
      tags: JSON.stringify(["gen-z", "pemilu", "bengkulu"]),
      background: "Generasi Z di Kota Bengkulu aktif di media sosial, tetapi kehadiran di pemilu lokal dan forum kebijakan tetap rendah. Kesenjangan ini sering dijelaskan sebagai apatisme, padahal bisa jadi soal kepercayaan institusi, biaya politik, dan desain partisipasi.",
      actors: JSON.stringify(["KPUD Bengkulu", "Bawaslu", "Kampus", "Komunitas pemuda", "Partai politik", "Media lokal"]),
      discussionQs: JSON.stringify([
        "Apakah rendahnya partisipasi berarti apatisme, atau ketidakpercayaan?",
        "Saluran mana yang dianggap bermakna oleh pemuda?",
        "Peran apa yang bisa dimainkan kampus tanpa menjadi mesin elektoral?",
      ]),
      featured: true,
    },
    {
      categoryId: cat("kebijakan-publik").id,
      title: "Digitalisasi Pelayanan Publik",
      slug: "digitalisasi-pelayanan-publik",
      description: "Transformasi layanan daring yang belum merata diakses warga.",
      location: "Kota Bengkulu",
      period: "2024–2026",
      tags: JSON.stringify(["egov", "pelayanan"]),
      background: "Aplikasi layanan mempercepat sebagian urusan, tetapi menyingkirkan warga dengan literasi digital rendah.",
      actors: JSON.stringify(["Diskominfo", "Kelurahan", "Warga"]),
      discussionQs: JSON.stringify(["Siapa yang tertinggal dari digitalisasi?"]),
      featured: true,
    },
    {
      categoryId: cat("ekonomi-politik").id,
      title: "Evaluasi Kebijakan Bantuan UMKM",
      slug: "evaluasi-kebijakan-bantuan-umkm",
      description: "Bantuan modal dan pelatihan yang belum tentu mengubah daya tahan usaha mikro.",
      location: "Provinsi Bengkulu",
      period: "2022–2026",
      tags: JSON.stringify(["umkm", "bantuan"]),
      background: "Program bantuan sering diukur dari serapan anggaran, bukan dari keberlanjutan usaha.",
      actors: JSON.stringify(["Dinas Koperasi", "Pelaku UMKM", "Bank daerah"]),
      discussionQs: JSON.stringify(["Apa indikator keberhasilan yang adil?"]),
      featured: true,
    },
    {
      categoryId: cat("konflik-sosial").id,
      title: "Konflik Tambang dan Masyarakat Lokal",
      slug: "konflik-tambang-masyarakat-lokal",
      description: "Ketegangan antara izin ekstraktif, ruang hidup, dan janji pembangunan.",
      location: "Bengkulu Utara",
      period: "2018–2026",
      tags: JSON.stringify(["tambang", "konflik"]),
      background: "Relasi kuasa antara perusahaan, pemerintah daerah, dan komunitas adat/lokal tidak simetris.",
      actors: JSON.stringify(["Pemda", "Perusahaan", "Masyarakat adat", "Ormas"]),
      discussionQs: JSON.stringify(["Siapa yang menanggung risiko lingkungan?"]),
      featured: true,
    },
    {
      categoryId: cat("sosial").id,
      title: "Kemiskinan Perkotaan",
      slug: "kemiskinan-perkotaan",
      description: "Kerentanan kerja informal di pinggiran kota.",
      location: "Kota Bengkulu",
      period: "2020–2026",
      tags: JSON.stringify(["kemiskinan"]),
      featured: false,
    },
    {
      categoryId: cat("lingkungan").id,
      title: "Transisi Energi di Daerah",
      slug: "transisi-energi-daerah",
      description: "Ketegangan antara target energi bersih dan ketergantungan fiskal daerah.",
      location: "Bengkulu",
      period: "2024–2030",
      tags: JSON.stringify(["energi"]),
      featured: true,
    },
    {
      categoryId: cat("politik").id,
      title: "Polarisasi Politik",
      slug: "polarisasi-politik",
      description: "Fragmentasi percakapan publik di ruang digital lokal.",
      location: "Indonesia",
      period: "2019–2026",
      tags: JSON.stringify(["polarisasi"]),
      featured: false,
    },
    {
      categoryId: cat("pembangunan").id,
      title: "Ketahanan Pangan",
      slug: "ketahanan-pangan",
      description: "Ketergantungan pangan dan tekanan harga di rumah tangga miskin.",
      location: "Bengkulu",
      period: "2023–2026",
      tags: JSON.stringify(["pangan"]),
      featured: false,
    },
    {
      categoryId: cat("sosial").id,
      title: "Pengangguran Muda",
      slug: "pengangguran-muda",
      description: "Lulusan baru yang tidak terserap pasar kerja formal.",
      location: "Kota Bengkulu",
      period: "2022–2026",
      tags: JSON.stringify(["pemuda", "kerja"]),
      featured: false,
    },
    {
      categoryId: cat("administrasi-publik").id,
      title: "Pelayanan Kesehatan Publik",
      slug: "pelayanan-kesehatan-publik",
      description: "Akses dan mutu layanan puskesmas di wilayah pinggiran.",
      location: "Kota Bengkulu",
      period: "2021–2026",
      tags: JSON.stringify(["kesehatan"]),
      featured: false,
    },
  ];

  for (const issue of issuesData) {
    await prisma.issue.create({
      data: {
        institutionId: institution.id,
        description: issue.description,
        location: issue.location,
        period: issue.period,
        tags: issue.tags ?? "[]",
        background: "background" in issue ? issue.background : issue.description,
        actors: "actors" in issue ? issue.actors : "[]",
        discussionQs: "discussionQs" in issue ? issue.discussionQs : "[]",
        featured: issue.featured ?? false,
        id: "id" in issue ? issue.id : undefined,
        categoryId: issue.categoryId,
        title: issue.title,
        slug: issue.slug,
      },
    });
  }

  const researchWs = await prisma.workspace.create({
    data: {
      id: IDS.wsResearch,
      institutionId: institution.id,
      title: "Faktor yang Memengaruhi Partisipasi Politik Generasi Z di Kota Bengkulu",
      description: "Penelitian campuran untuk membedah faktor kelembagaan, digital, dan sosial.",
      type: WorkspaceType.RESEARCH,
      progress: 62,
      issueId: IDS.issueGenZ,
      createdById: IDS.lecturer,
      members: {
        create: [
          { userId: IDS.lecturer, role: MemberRole.OWNER },
          { userId: IDS.student, role: MemberRole.EDITOR },
          { userId: IDS.researcher, role: MemberRole.EDITOR },
        ],
      },
    },
  });

  const project = await prisma.researchProject.create({
    data: {
      workspaceId: researchWs.id,
      topic: researchWs.title,
      problemStatement: "Partisipasi formal Generasi Z di Kota Bengkulu rendah, sementara aktivitas digital tinggi. Kesenjangan ini belum dijelaskan secara kontekstual.",
      location: "Kota Bengkulu",
      period: "2025–2026",
    },
  });

  const sectionContent: Record<string, string> = {
    TOPIC: "Fenomena: kehadiran pemilih 17–26 tahun di Pilkada dan forum musrenbang Kota Bengkulu lebih rendah dibanding kohort lebih tua, meski penetrasi media sosial tinggi.",
    RESEARCH_QUESTION: "Faktor apa yang memengaruhi partisipasi politik Generasi Z di Kota Bengkulu?",
    OBJECTIVES: "1) Mengidentifikasi faktor sosial, digital, dan kelembagaan.\n2) Menjelaskan bagaimana kepercayaan institusi bekerja.\n3) Merumuskan rekomendasi pendidikan pemilih yang kontekstual.",
    LITERATURE: "Kajian political efficacy (Almond & Verba; Norris) jarang diuji di kota menengah Indonesia. Studi Gen Z nasional cenderung metropolitan-centric.",
    FRAMEWORK: "Niat berpartisipasi dipengaruhi political efficacy, literasi digital, jaringan sosial, dan kepercayaan pada KPUD/pemerintah daerah.",
    VARIABLES: "DV: partisipasi politik (memilih, kampanye, diskusi, audiensi).\nIV: literasi politik, penggunaan medsos, kepercayaan institusi, status sosial-ekonomi.",
    METHODOLOGY: "Metode campuran: survei kuantitatif (n direncanakan 300) + 12 wawancara mendalam.",
    SAMPLING: "Pemuda 17–26 tahun berdomisili Kota Bengkulu, sampling bertingkat per kecamatan.",
    INSTRUMENT: "Kuesioner Likert 5 poin dan panduan wawancara semi-terstruktur.",
    DATA_COLLECTION: "Survei daring 3 minggu; wawancara tatap muka di kampus dan komunitas.",
    FINDINGS: "Kepercayaan pada institusi lokal tampak lebih menjelaskan niat memilih daripada intensitas penggunaan media sosial.",
  };

  await prisma.researchSection.createMany({
    data: RESEARCH_STAGES.map((s) => ({
      projectId: project.id,
      stage: s.key,
      title: s.label,
      guidance: s.prompt,
      example: s.example,
      content: sectionContent[s.key] ?? "",
      status: sectionContent[s.key] ? "DRAFT" : "EMPTY",
    })),
  });

  await prisma.researchQuestion.create({
    data: {
      projectId: project.id,
      text: "Faktor apa yang memengaruhi partisipasi politik Generasi Z di Kota Bengkulu?",
      kind: "utama",
    },
  });

  await prisma.evidence.createMany({
    data: [
      {
        institutionId: institution.id,
        workspaceId: researchWs.id,
        issueId: IDS.issueGenZ,
        title: "Tingkat partisipasi pemilih muda Pilkada Bengkulu",
        type: EvidenceType.STATISTICS,
        source: "KPU Provinsi Bengkulu",
        year: 2024,
        reliability: Reliability.HIGH,
        citation: "KPU Provinsi Bengkulu. (2024). Rekapitulasi partisipasi pemilih.",
        description: "Data kehadiran pemilih menurut kelompok umur.",
        createdById: IDS.lecturer,
      },
      {
        institutionId: institution.id,
        workspaceId: researchWs.id,
        title: "Wawancara komunitas pemuda Ratu Agung",
        type: EvidenceType.INTERVIEW,
        year: 2025,
        reliability: Reliability.MEDIUM,
        citation: "Catatan lapangan, 12 Februari 2025.",
        description: "Responden menekankan ketidakpercayaan pada janji elektoral.",
        createdById: IDS.student,
      },
      {
        institutionId: institution.id,
        workspaceId: researchWs.id,
        title: "Norris — Digital Politics",
        type: EvidenceType.JOURNAL,
        author: "Pippa Norris",
        year: 2011,
        reliability: Reliability.HIGH,
        citation: "Norris, P. (2011). Democratic Deficit.",
        createdById: IDS.lecturer,
      },
    ],
  });

  const policyWs = await prisma.workspace.create({
    data: {
      id: IDS.wsPolicy,
      institutionId: institution.id,
      title: "Evaluasi Kebijakan Bantuan UMKM",
      description: "Menilai apakah bantuan modal mengubah daya tahan usaha mikro.",
      type: WorkspaceType.POLICY,
      progress: 48,
      createdById: IDS.practitioner,
      members: { create: [{ userId: IDS.practitioner, role: MemberRole.OWNER }, { userId: IDS.lecturer, role: MemberRole.EDITOR }] },
    },
  });

  const policy = await prisma.policyAnalysis.create({
    data: {
      workspaceId: policyWs.id,
      issueTitle: "Bantuan UMKM belum tentu meningkatkan keberlanjutan usaha",
      definition: "Kesenjangan antara serapan anggaran bantuan dan daya tahan usaha setelah 12 bulan.",
      nodes: {
        create: [
          { kind: "EFFECT", label: "Usaha mikro stagnan / tutup dalam setahun", x: 220, y: 40 },
          { kind: "EFFECT", label: "Ketergantungan pada siklus bantuan", x: 420, y: 40 },
          { kind: "PROBLEM", label: "Desain bantuan tidak menyentuh akar kerentanan", x: 280, y: 180 },
          { kind: "CAUSE", label: "Indikator sukses = serapan, bukan survival", x: 80, y: 320 },
          { kind: "CAUSE", label: "Akses informasi timpang", x: 280, y: 320 },
          { kind: "CAUSE", label: "Pendampingan pasca-cair lemah", x: 480, y: 320 },
        ],
      },
      stakeholders: {
        create: [
          { name: "Dinas Koperasi", interest: 80, influence: 85, position: "pendukung bersyarat", strategy: "Libatkan dalam desain indikator" },
          { name: "Pelaku UMKM mikro", interest: 95, influence: 30, position: "pendukung", strategy: "Dengar kebutuhan non-modal" },
          { name: "Bank daerah", interest: 55, influence: 70, position: "netral", strategy: "Jaga insentif penyaluran" },
          { name: "Dewan", interest: 60, influence: 75, position: "ambigu", strategy: "Sediakan brief berbasis evidence" },
        ],
      },
      alternatives: {
        create: [
          { title: "Tetap bantuan tunai + verifikasi ketat", benefits: "Cepat diserap", risks: "Tidak mengubah kapasitas", feasibility: 80, difficulty: 30, expectedImpact: 40 },
          { title: "Bantuan + pendampingan 12 bulan", benefits: "Meningkatkan survival", risks: "Biaya fasilitator", feasibility: 60, difficulty: 55, expectedImpact: 75 },
          { title: "Insentif pasar/akses rantai pasok", benefits: "Struktural", risks: "Kompleks secara politik", feasibility: 40, difficulty: 70, expectedImpact: 70 },
        ],
      },
    },
  });

  await prisma.policyEvaluation.createMany({
    data: [
      { policyId: policy.id, criterion: "Impact", score: 4 },
      { policyId: policy.id, criterion: "Cost", score: 3 },
      { policyId: policy.id, criterion: "Feasibility", score: 3 },
      { policyId: policy.id, criterion: "Equity", score: 4 },
      { policyId: policy.id, criterion: "Sustainability", score: 3 },
      { policyId: policy.id, criterion: "Public Acceptance", score: 4 },
    ],
  });

  const surveyWs = await prisma.workspace.create({
    data: {
      id: IDS.wsSurvey,
      institutionId: institution.id,
      title: "Survey Persepsi Masyarakat terhadap Pelayanan Publik",
      type: WorkspaceType.SURVEY,
      progress: 70,
      createdById: IDS.lecturer,
      members: { create: [{ userId: IDS.lecturer, role: MemberRole.OWNER }] },
    },
  });

  const survey = await prisma.survey.create({
    data: {
      id: IDS.survey,
      institutionId: institution.id,
      workspaceId: surveyWs.id,
      title: "Survey Persepsi Masyarakat terhadap Pelayanan Publik",
      description: "Mengukur persepsi akses, kejelasan informasi, dan keadilan layanan.",
      slug: "persepsi-pelayanan-publik",
      status: SurveyStatus.PUBLISHED,
      createdById: IDS.lecturer,
    },
  });

  const questions = await Promise.all(
    [
      { prompt: "Usia", type: QuestionType.NUMBER, options: "[]" },
      { prompt: "Gender", type: QuestionType.MULTIPLE_CHOICE, options: JSON.stringify(["Perempuan", "Laki-laki", "Lainnya"]) },
      { prompt: "Layanan publik di kota ini mudah diakses", type: QuestionType.LIKERT, options: JSON.stringify(["1", "2", "3", "4", "5"]) },
      { prompt: "Apakah Anda menggunakan layanan daring dalam 6 bulan terakhir?", type: QuestionType.YES_NO, options: JSON.stringify(["Ya", "Tidak"]) },
      { prompt: "Kendala utama yang Anda alami", type: QuestionType.SHORT_ANSWER, options: "[]" },
    ].map((q, order) =>
      prisma.surveyQuestion.create({ data: { surveyId: survey.id, ...q, required: true, order } }),
    ),
  );

  const demoRows = [
    ["24", "Perempuan", "4", "Ya", "Informasi kurang jelas"],
    ["21", "Laki-laki", "3", "Tidak", "Antrian panjang"],
    ["26", "Perempuan", "5", "Ya", "Petugas ramah"],
    ["19", "Laki-laki", "2", "Tidak", "Aplikasi sering error"],
    ["23", "Perempuan", "4", "Ya", "Jam layanan terbatas"],
    ["28", "Laki-laki", "3", "Ya", "Tidak ada jejak pengaduan"],
    ["20", "Perempuan", "4", "Tidak", "Harus datang berulang"],
  ];
  const locs = ["Ratu Agung", "Muara Bangkahulu", "Selebar", "Sungai Serut", "Teluk Segara", "Gading Cempaka", "Kampung Melayu"];
  for (let i = 0; i < demoRows.length; i += 1) {
    await prisma.surveyResponse.create({
      data: {
        surveyId: survey.id,
        respondent: `R-0${i + 1}`,
        location: locs[i],
        answers: {
          create: questions.map((q, idx) => ({ questionId: q.id, value: demoRows[i][idx] })),
        },
      },
    });
  }

  const classWs = await prisma.workspace.create({
    data: {
      id: IDS.wsClass,
      institutionId: institution.id,
      title: "Kelas Metode Penelitian Politik",
      type: WorkspaceType.CLASSROOM,
      progress: 40,
      createdById: IDS.lecturer,
      members: { create: [{ userId: IDS.lecturer, role: MemberRole.OWNER }, { userId: IDS.student, role: MemberRole.EDITOR }] },
    },
  });

  const classroom = await prisma.classroom.create({
    data: {
      id: IDS.class,
      institutionId: institution.id,
      workspaceId: classWs.id,
      name: "Metode Penelitian Politik",
      course: "ILP 3201",
      semester: "Genap 2025/2026",
      lecturerId: IDS.lecturer,
      inviteCode: "FISIP1",
      members: { create: [{ userId: IDS.student }, ...extraStudents.slice(0, 8).map((s) => ({ userId: s.id }))] },
    },
  });

  const caseStudy = await prisma.caseStudy.create({
    data: {
      classId: classroom.id,
      title: "Konflik Tambang dan Masyarakat Lokal",
      background: "Pemerintah daerah menerbitkan izin perluasan tambang di wilayah yang beririsan dengan ruang hidup warga.",
      problem: "Bagaimana merancang keputusan yang adil ketika manfaat fiskal berbenturan dengan risiko sosial-ekologis?",
      actors: JSON.stringify(["Pemerintah", "Pedagang", "Investor", "Masyarakat", "Media", "Akademisi"]),
      questions: JSON.stringify([
        "Siapa yang menanggung risiko jangka panjang?",
        "Evidence apa yang absen dari dokumen AMDAL?",
      ]),
      context: "Bengkulu Utara, 2024",
    },
  });

  await prisma.rolePlay.createMany({
    data: [
      { caseId: caseStudy.id, name: "Pemerintah", interest: "Pendapatan daerah", objective: "Menjaga investasi tanpa gejolak", constraint: "Tekanan fiskal", strategy: "Mediasi bertahap" },
      { caseId: caseStudy.id, name: "Masyarakat", interest: "Ruang hidup", objective: "Menolak perluasan tanpa persetujuan", constraint: "Akses hukum terbatas", strategy: "Aliansi kampus dan media" },
      { caseId: caseStudy.id, name: "Investor", interest: "Kepastian izin", objective: "Perluasan produksi", constraint: "Reputasi ESG", strategy: "CSR dan lobi" },
      { caseId: caseStudy.id, name: "Akademisi", interest: "Evidence", objective: "Menjaga ketelitian publik", constraint: "Akses data", strategy: "Policy brief independen" },
    ],
  });

  await prisma.assignment.create({
    data: {
      classId: classroom.id,
      title: "Peta stakeholder kasus tambang",
      description: "Susun matriks kepentingan-pengaruh dan lampirkan minimal 3 evidence.",
      createdById: IDS.lecturer,
    },
  });

  const extras = [
    "Digitalisasi Kelurahan Percontohan",
    "Ketahanan Pangan Rumah Tangga Miskin",
    "Polarisasi Percakapan Digital Lokal",
    "Akses Puskesmas Pinggiran",
    "Pengangguran Lulusan Baru",
    "Partisipasi Perempuan dalam Musrenbang",
    "Transisi Energi dan Fiskal Daerah",
    "Relokasi Pasar Tradisional",
  ];
  for (const title of extras) {
    await prisma.workspace.create({
      data: {
        institutionId: institution.id,
        title,
        type: WorkspaceType.RESEARCH,
        progress: 20 + Math.floor(Math.random() * 50),
        createdById: IDS.lecturer,
        members: { create: { userId: IDS.lecturer, role: MemberRole.OWNER } },
      },
    });
  }

  const interview = await prisma.interview.create({
    data: {
      workspaceId: researchWs.id,
      createdById: IDS.student,
      respondent: "Rizky (21), mahasiswa",
      location: "Ratu Agung",
      interviewer: "Siti Nurhaliza",
      consent: true,
      transcript:
        "Saya aktif di media sosial, tapi jarang datang ke TPS. Bukan karena malas, lebih karena merasa suara tidak mengubah apa-apa. Kalau ada forum yang jelas tindak lanjutnya, mungkin saya datang.",
    },
  });

  const theme = await prisma.theme.create({
    data: { workspaceId: researchWs.id, name: "Kepercayaan institusi" },
  });
  const code = await prisma.qualCode.create({
    data: { workspaceId: researchWs.id, name: "Ketidakpercayaan", color: "#7c3aed", themeId: theme.id },
  });
  await prisma.quote.create({
    data: {
      interviewId: interview.id,
      codeId: code.id,
      speaker: "Rizky",
      text: "Bukan karena malas, lebih karena merasa suara tidak mengubah apa-apa.",
    },
  });
  await prisma.finding.create({
    data: {
      workspaceId: researchWs.id,
      themeId: theme.id,
      title: "Apatisme bukan penjelasan tunggal",
      statement: "Kutipan wawancara menunjukkan rendahnya niat memilih lebih dekat pada ketidakpercayaan hasil, bukan ketidaktahuan prosedur.",
    },
  });

  await prisma.argumentTree.create({
    data: {
      workspaceId: researchWs.id,
      title: "Apatisme Gen Z",
      claims: {
        create: {
          statement: "Rendahnya partisipasi Gen Z di Bengkulu terutama disebabkan apatisme generasi.",
          reasoning: "Asumsi ini populer di media, tetapi belum diuji dengan evidence lokal.",
          counters: {
            create: { text: "Data wawancara menunjukkan ketidakpercayaan institusi, bukan ketidaktahuan atau kemalasan." },
          },
        },
      },
    },
  });

  await prisma.publication.create({
    data: {
      institutionId: institution.id,
      workspaceId: policyWs.id,
      title: "Policy Brief — Meninjau Ulang Bantuan UMKM",
      type: "POLICY_BRIEF",
      year: 2026,
      createdById: IDS.practitioner,
      content:
        "Ringkasan eksekutif: Bantuan UMKM di Bengkulu berhasil menyerap anggaran, tetapi belum terbukti menahan penutupan usaha mikro dalam 12 bulan. Rekomendasi: geser indikator dari serapan ke survival rate, dan wajibkan pendampingan pasca-cair.",
    },
  });

  await prisma.knowledgeItem.createMany({
    data: [
      { institutionId: institution.id, workspaceId: researchWs.id, title: "Temuan awal partisipasi Gen Z", kind: "FINDING", year: 2026, location: "Kota Bengkulu", tags: JSON.stringify(["politik"]) },
      { institutionId: institution.id, workspaceId: policyWs.id, title: "Rekomendasi indikator UMKM", kind: "POLICY", year: 2026, tags: JSON.stringify(["umkm"]) },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      { slug: "individual", name: "Individual", priceLabel: "Rp99.000 / bulan", description: "Untuk dosen atau peneliti mandiri", features: JSON.stringify(["5 workspace", "10GB", "AI partner"]), order: 1 },
      { slug: "department", name: "Prodi / Department", priceLabel: "Rp999.000 / bulan", description: "Untuk program studi", features: JSON.stringify(["Workspace tak terbatas", "100GB", "Kelas"]), highlighted: true, order: 2 },
      { slug: "faculty", name: "Fakultas / Universitas", priceLabel: "Hubungi kami", description: "SSO dan pelatihan", features: JSON.stringify(["SSO", "Storage tak terbatas", "Pelatihan"]), order: 3 },
    ],
  });

  await prisma.activity.createMany({
    data: [
      { institutionId: institution.id, workspaceId: researchWs.id, userId: IDS.student, action: "evidence.added", detail: "Mengunggah catatan wawancara" },
      { institutionId: institution.id, workspaceId: surveyWs.id, userId: IDS.lecturer, action: "survey.published", detail: "Survei pelayanan publik" },
      { institutionId: institution.id, workspaceId: policyWs.id, userId: IDS.practitioner, action: "policy.updated", detail: "Memperbarui stakeholder matrix" },
    ],
  });

  await prisma.notification.createMany({
    data: [
      { userId: IDS.lecturer, type: "SURVEY_RESPONSE", title: "Survei mendapat respons baru", body: "Ada 7 respons pada survei pelayanan publik.", href: `/surveys/${survey.id}/analytics` },
      { userId: IDS.lecturer, type: "ASSIGNMENT", title: "Mahasiswa mengumpulkan tugas", body: "Siti Nurhaliza mulai mengerjakan peta stakeholder.", href: `/classroom/${classroom.id}` },
      { userId: IDS.student, type: "WORKSPACE_INVITE", title: "Anda diundang ke workspace", body: "Dr. Andi Prasetyo mengundang Anda ke riset Gen Z.", href: `/workspaces/${researchWs.id}` },
    ],
  });

  await prisma.comment.create({
    data: {
      workspaceId: researchWs.id,
      userId: IDS.lecturer,
      targetType: "section",
      targetId: "RESEARCH_QUESTION",
      body: "Pertanyaan utama sudah cukup tajam. Pastikan turunan RQ tidak melebar ke seluruh Indonesia.",
    },
  });

  console.log("Seed selesai.");
  console.log("Akun demo:");
  console.log("  admin@fisipollab.id");
  console.log("  lecturer@fisipollab.id");
  console.log("  student@fisipollab.id");
  console.log(`  password: ${password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
