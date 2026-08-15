import type { AIGenerateInput, AIGenerateResult, AIProvider } from "./types";

function has(text: string, ...needles: string[]) {
  const hay = text.toLowerCase();
  return needles.some((n) => hay.includes(n.toLowerCase()));
}

function extractTopic(prompt: string) {
  const cleaned = prompt
    .replace(/saya ingin meneliti/i, "")
    .replace(/bantu/i, "")
    .replace(/buatkan/i, "")
    .trim();
  return cleaned.slice(0, 180) || "fenomena sosial-politik yang sedang dikaji";
}

function guidedQuestions(topic: string) {
  return [
    `Apa fenomena konkret yang Anda amati terkait **${topic}**?`,
    "Apa indikasi (data, peristiwa, atau keluhan) bahwa ini memang menjadi masalah?",
    "Kelompok atau aktor mana yang paling terdampak?",
    "Wilayah dan periode mana yang menjadi batas kajian?",
    "Apakah fokus Anda pada penyebab, perilaku, atau intervensi kebijakan?",
    "Evidence apa yang sudah Anda miliki, dan apa yang masih kosong?",
  ]
    .map((q, i) => `${i + 1}. ${q}`)
    .join("\n");
}

function buildFromKind(prompt: string, context: string) {
  const topic = extractTopic(prompt);
  const ctx = context ? `\n\nKonteks workspace:\n${context.slice(0, 1200)}` : "";

  if (has(prompt, "challenge", "tantang", "kelemahan", "weakness", "bias")) {
    return `## Challenge My Thinking

Asumsi dalam argumen Anda tentang **${topic}** perlu diuji, bukan diterima.

1. **Evidence** — Klaim mana yang sudah tertaut ke data, wawancara, atau dokumen? Mana yang masih opini?
2. **Penjelasan alternatif** — Apakah rendahnya partisipasi bisa dijelaskan oleh desain pemilu, biaya politik, atau ketidakpercayaan institusi — bukan apatisme generasi?
3. **Sampel** — Apakah responden mewakili keragaman kelas, gender, dan wilayah, atau hanya yang termudah dijangkau?
4. **Bias pertanyaan** — Apakah instrumen mengarahkan jawaban menuju kesimpulan yang sudah Anda harapkan?
5. **Konteks lokal** — Temuan dari kota lain tidak otomatis berlaku di lokasi kajian Anda.

Gunakan pertanyaan ini untuk merevisi rumusan, bukan untuk membuang gagasan awal.${ctx}`;
  }

  if (has(prompt, "research question", "pertanyaan penelitian", "rumusan")) {
    return `## Usulan Research Question

**Utama**
Faktor apa yang memengaruhi ${topic}?

**Turunan**
1. Bagaimana aktor lokal memahami dan merespons fenomena ini?
2. Sejauh mana faktor kelembagaan, sosial, dan digital saling berinteraksi?
3. Intervensi apa yang paling masuk akal jika temuan terkonfirmasi?

**Catatan partner berpikir**
Jangan mulai dari solusi. Pastikan pertanyaan bisa dijawab dengan evidence yang realistis dikumpulkan.${ctx}`;
  }

  if (has(prompt, "kuesioner", "questionnaire", "survei", "survey", "likert")) {
    return `## Draf Kuesioner Awal

**A. Profil**
- Usia, gender, pendidikan, kecamatan

**B. Persepsi (Likert 1–5)**
1. Saya merasa suara saya diperhitungkan dalam keputusan publik.
2. Informasi layanan/kebijakan mudah saya akses.
3. Saya percaya institusi terkait bekerja secara adil.

**C. Perilaku**
- Dalam 12 bulan terakhir, aktivitas publik apa yang Anda ikuti?

**Uji bias**
Hindari pertanyaan yang sudah mengandung penilaian ("mengapa pemerintah gagal..."). Gunakan bahasa netral, lalu uji dengan 5 responden sebelum publish.${ctx}`;
  }

  if (has(prompt, "policy brief", "rekomendasi", "stakeholder")) {
    return `## Arah Analisis Kebijakan

**Definisi masalah**
${topic} perlu dirumuskan sebagai kesenjangan antara kondisi aktual dan norma/tujuan kebijakan — bukan sebagai kesalahan satu aktor.

**Akar masalah (awal)**
- Kapasitas kelembagaan
- Insentif aktor
- Asimetri informasi
- Keterbatasan sumber daya

**Stakeholder yang wajib dipetakan**
Pemerintah daerah, kelompok terdampak, aktor ekonomi, media, akademisi.

**Rekomendasi sementara**
Tawarkan 2–3 alternatif dengan trade-off (dampak, biaya, kelayakan politik), bukan satu solusi tunggal.${ctx}`;
  }

  if (has(prompt, "kode", "coding", "tema", "wawancara", "transcript")) {
    return `## Saran Coding Awal

Kode induk yang bisa diuji pada transkrip:
- Ekonomi / penghidupan
- Lingkungan / ruang hidup
- Pelayanan publik
- Kepercayaan institusi
- Politik & representasi
- Kebijakan & implementasi

Alur: kutipan → kode → kategori → tema → pola → temuan.
Jangan naik ke tema sebelum kutipan cukup beragam antar responden.${ctx}`;
  }

  if (has(prompt, "sederhanakan", "simplify", "jelaskan", "explain")) {
    return `## Penjelasan Ringkas

Anda sedang meneliti **${topic}**.

Intinya: amati fenomena → rumuskan pertanyaan yang bisa diuji → kumpulkan evidence → analisis dengan jujur terhadap data → bangun argumen → hasilkan pengetahuan yang bisa dipakai orang lain.

AI hanya menemani langkah itu. Keputusan akademik tetap di tangan Anda.${ctx}`;
  }

  return `## Partner Berpikir

Topik yang Anda bawa: **${topic}**

Sebelum menyusun kerangka, jawab dulu:

${guidedQuestions(topic)}

Setelah itu kita bisa menyusun problem statement, research question, dan metode — secara bertahap, dan selalu tertaut ke evidence.${ctx}`;
}

export const mockProvider: AIProvider = {
  name: "mock",
  async generate(input: AIGenerateInput): Promise<AIGenerateResult> {
    const text = buildFromKind(input.prompt, input.context ?? "");
    return {
      text,
      provider: "mock",
      model: "fisipol-thinking-partner",
      disclaimer: true,
    };
  },
};
