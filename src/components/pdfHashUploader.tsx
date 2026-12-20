
import { useState, type ChangeEvent } from "react";
import { hashPdf } from "../utils/hashPdf";

export default function PdfHashUploader() {
  const [fileName, setFileName] = useState("");
  const [hash, setHash] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setFileName(file.name);
    setHash("");
    setError("");
    setIsLoading(true);

    try {
      const result = await hashPdf(file);
      setHash(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <h2>Hash PDF Document</h2>

      <input
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFileChange}
      />

      {fileName && <p>Selected file: {fileName}</p>}

      {isLoading && <p>Generating SHA-256 hash...</p>}

      {error && <p role="alert">{error}</p>}

      {hash && (
        <div>
          <h3>SHA-256 Hash</h3>
          <p style={{ overflowWrap: "anywhere" }}>{hash}</p>
        </div>
      )}
    </div>
  );
}
