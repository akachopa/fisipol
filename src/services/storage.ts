import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { nanoid } from "nanoid";

const ALLOWED = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
  "text/plain",
  "image/png",
  "image/jpeg",
  "image/webp",
  "audio/mpeg",
  "audio/wav",
  "audio/webm",
]);

export async function saveUpload(file: File) {
  if (!ALLOWED.has(file.type)) {
    throw new Error("Tipe berkas tidak diizinkan.");
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("Berkas melebihi 15MB.");
  }
  const dir = path.resolve(process.env.UPLOAD_DIR || "./uploads");
  await mkdir(dir, { recursive: true });
  const ext = path.extname(file.name) || "";
  const filename = `${nanoid()}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const filePath = path.join(dir, filename);
  await writeFile(filePath, buffer);
  return { filePath: `/uploads/${filename}`, filename, type: file.type, size: file.size };
}
