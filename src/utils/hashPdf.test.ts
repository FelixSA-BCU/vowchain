
import { describe, expect, it } from "vitest";
import { hashPdf } from "./hashPdf";

describe("hashPdf", () => {
  it("rejects unsupported file types", async () => {
    const file = new File(
      ["This is not a PDF"],
      "document.txt",
      { type: "text/plain" }
    );

    await expect(hashPdf(file)).rejects.toThrow(
      "Please select a PDF file."
    );
  });

  it("rejects empty PDF files", async () => {
    const file = new File([], "empty.pdf", {
      type: "application/pdf",
    });

    await expect(hashPdf(file)).rejects.toThrow(
      "The selected PDF file is empty."
    );
  });
});
