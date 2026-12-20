
export async function hashPdf(file: File): Promise<`0x${string}`> {
  // Check that the selected file is a PDF
  if (!file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Please select a PDF file.");
  }

  // Check that the file is not empty
  if (file.size === 0) {
    throw new Error("The selected PDF file is empty.");
  }

  // Read the file as binary data
  const fileBuffer = await file.arrayBuffer();

  // Generate a SHA-256 hash using the Web Crypto API
  const hashBuffer = await crypto.subtle.digest("SHA-256", fileBuffer);

  // Convert the hash into a hexadecimal string
  const hashArray = Array.from(new Uint8Array(hashBuffer));

  const hashHex = hashArray
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  // Return the hash in bytes32 format for Solidity
  return `0x${hashHex}`;
}
