export async function hashPdf(file: File): Promise<`0x${string}`> {
  
  if (!file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Please select a PDF file.");
  }

  if (file.size === 0) {
    throw new Error("The selected PDF file is empty.");
  }

  const fileBuffer = await file.arrayBuffer();

  const hashBuffer = await crypto.subtle.digest("SHA-256", fileBuffer);

  const hashArray = Array.from(new Uint8Array(hashBuffer));

  const hashHex = hashArray
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return `0x${hashHex}`;
}
