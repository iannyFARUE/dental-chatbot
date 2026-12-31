const ALLOWED_EXTENSIONS = ["pdf", "txt", "docx"];
const BYTES_PER_MB = 1024 * 1024;
const MAX_FILE_BYTES = 10 * BYTES_PER_MB;

/** For the file picker's `accept` attribute. */
export const ACCEPTED_FILES = ALLOWED_EXTENSIONS.map((extension) => `.${extension}`).join(",");

/** Instant feedback only. The API makes the real decision. */
export function getFileError(file: File): string | null {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXTENSIONS.includes(extension)) return "Only PDF, TXT and DOCX files are supported.";
  if (file.size > MAX_FILE_BYTES) return "This file is too large. The limit is 10 MB.";
  if (file.size === 0) return "This file is empty.";
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < BYTES_PER_MB) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / BYTES_PER_MB).toFixed(1)} MB`;
}
