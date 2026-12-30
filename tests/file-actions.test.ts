import { describe, expect, it } from "vitest";
import { matchFiles } from "@/lib/file-actions";
import { TOOLS } from "@/lib/tools";

const photo = new File(["image"], "photo.jpg", { type: "image/jpeg" });
const pdf = new File(["file"], "file.pdf", { type: "application/pdf" });

describe("homepage file suggestions", () => {
  it("offers only tools that can accept the entire selection", () => {
    expect(matchFiles([photo]).slugs).toEqual(["image-compressor", "image-resizer", "image-converter"]);
    expect(matchFiles([pdf]).slugs).toEqual(["pdf-merger", "pdf-splitter", "pdf-compressor"]);
    expect(matchFiles([photo, photo]).slugs).toEqual(["image-compressor"]);
    expect(matchFiles([pdf, pdf]).slugs).toEqual(["pdf-merger"]);
    expect(matchFiles([pdf, photo]).error).toBeTruthy();
    expect(matchFiles(Array(21).fill(photo)).error).toBeTruthy();
  });

  it("supports common text formats while bounding the size of live text previews", () => {
    const csv = new File(["a,b"], "example.CSV");
    expect(matchFiles([csv]).slugs).toEqual(["csv-to-json"]);
    expect(matchFiles([new File(["{}"], "file.json")]).slugs).toEqual(["json-formatter"]);
    expect(matchFiles([new File(["hello"], "file.txt")]).slugs).toEqual(["word-counter"]);
    expect(matchFiles([csv, csv]).error).toBeTruthy();
    expect(matchFiles([new File([new Uint8Array(1024 * 1024 + 1)], "large.txt")]).error).toBeTruthy();
    expect(matchFiles([new File([], "file.bin")]).error).toBeTruthy();
  });

  it("routes PSD and PSB files to the PSD converter without the 1 MB text limit", () => {
    const psd = new File([new Uint8Array(1024 * 1024 + 1)], "artwork.psd");
    const psb = new File([new Uint8Array(64)], "poster.PSB");
    expect(matchFiles([psd]).slugs).toEqual(["psd-converter"]);
    expect(matchFiles([psb]).slugs).toEqual(["psd-converter"]);
    expect(matchFiles([psd, psb]).error).toBeTruthy();
  });

  it("only offers tools in the directory", () => {
    const slugs = TOOLS.map((tool) => tool.slug);
    for (const file of [photo, pdf, new File([], "design.psd"), ...["csv", "txt", "json"].map(ext => new File([], `file.${ext}`))]) {
      expect(slugs).toEqual(expect.arrayContaining(matchFiles([file]).slugs!));
    }
  });
});
