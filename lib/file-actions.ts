const actions = {
  image: ["image-compressor", "image-resizer", "image-converter"],
  psd: ["psd-converter"],
  pdf: ["pdf-merger", "pdf-splitter", "pdf-compressor"],
  json: ["json-formatter"],
  csv: ["csv-to-json"],
  txt: ["word-counter"],
};

export type FileKind = keyof typeof actions;
export const fileAccept = ".jpg,.jpeg,.png,.webp,.psd,.psb,.pdf,.json,.txt,.csv";

function fileKind(file: File): FileKind | undefined {
  if (["image/jpeg", "image/png", "image/webp"].includes(file.type)) return "image";
  if (file.type === "application/pdf") return "pdf";
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "psd" || extension === "psb") return "psd";
  if (extension === "json" || extension === "csv" || extension === "txt") return extension;
}

export function matchFiles(files: File[]) {
  const kind = files.length ? fileKind(files[0]) : undefined;
  if (!kind) return { error: "Choose a JPG, PNG, WebP, PSD, PDF, JSON, CSV or TXT file." };
  if (files.some((file) => fileKind(file) !== kind)) {
    return { error: "Choose files of the same type together." };
  }
  if (kind === "psd" && files.length > 1) {
    return { error: "Choose one PSD file at a time." };
  }
  if (kind !== "image" && kind !== "pdf" && kind !== "psd") {
    if (files.length > 1) return { error: "Choose one text file at a time." };
    if (files[0].size > 1024 * 1024) return { error: "Choose a text file up to 1 MB." };
  }
  if (kind === "image" && files.length > 20) return { error: "Choose up to 20 images at a time." };

  return { kind, slugs: files.length > 1 ? actions[kind].slice(0, 1) : actions[kind] };
}
